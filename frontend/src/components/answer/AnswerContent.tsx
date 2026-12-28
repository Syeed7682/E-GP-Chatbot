import React, { useMemo, useState } from 'react';
import { Check, Copy, Monitor } from 'lucide-react';
import { formatAssistantAnswer } from '../../utils/answerFormatting';
import {
  NestedListNode,
  ProcedureStepCard,
  ProcedureStepItem,
} from './ProcedureStepCard';
import { ImportantInformation, ImportantNoteItem } from './ImportantInformation';

type AnswerBlock =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'paragraph'; text: string }
  | { kind: 'blockquote'; lines: string[] }
  | { kind: 'ordered'; items: ProcedureStepItem[]; isProcedural: boolean }
  | { kind: 'unordered'; items: NestedListNode[] }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'code'; language: string; content: string }
  | { kind: 'hr' };

const parseMarkdownTableRow = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());

const isMarkdownTableSeparator = (line: string): boolean =>
  parseMarkdownTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell));

const isSafeHref = (url: string): boolean => /^(https?:\/\/|mailto:)/i.test(url.trim());

const getIndent = (line: string): number => {
  const m = line.match(/^(\s*)/);
  return m ? m[1].replace(/\t/g, '  ').length : 0;
};

const isStructuralLine = (trimmed: string): boolean =>
  !trimmed ||
  /^```/.test(trimmed) ||
  /^#{1,6}\s+/.test(trimmed) ||
  /^>\s?/.test(trimmed) ||
  /^(?:\*\*)?\d+[.)](?:\*\*)?\s+/.test(trimmed) ||
  /^[-*•]\s+/.test(trimmed) ||
  /^---+$/.test(trimmed) ||
  /^(?:\*\*)?(Important Information|Important|Note|Warning|Caution|Requirement|Mandatory|Attention|Tip)(?:\*\*)?\s*:/i.test(
    trimmed
  );

const splitNumberedTitleAndBody = (content: string): { title?: string; body: string } => {
  const boldSplit = content.match(/^\*\*([^*]+)\*\*\s*(?:[—–:]|\s-\s)\s*(.+)$/);
  if (boldSplit) {
    return { title: boldSplit[1].trim(), body: boldSplit[2].trim() };
  }
  const boldOnly = content.match(/^\*\*([^*]+)\*\*$/);
  if (boldOnly) {
    return { title: boldOnly[1].trim(), body: '' };
  }
  const plainSplit = content.match(/^([^—–:]{3,60})\s*(?:[—–:]|\s-\s)\s*(.+)$/);
  if (plainSplit && plainSplit[1].split(/\s+/).length <= 8) {
    return { title: plainSplit[1].trim(), body: plainSplit[2].trim() };
  }
  return { body: content.trim() };
};

/** Parse indented list lines into a nested tree. */
function parseNestedList(
  lines: string[],
  startIndex: number,
  baseIndent: number
): { nodes: NestedListNode[]; nextIndex: number } {
  const nodes: NestedListNode[] = [];
  let i = startIndex;

  while (i < lines.length) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    const indent = getIndent(raw);
    if (indent < baseIndent) break;

    const bulletMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    const numMatch = trimmed.match(/^(?:\*\*)?(\d+)[.)](?:\*\*)?\s+(.+)$/);

    if (!bulletMatch && !numMatch) break;

    if (indent > baseIndent && nodes.length > 0) {
      const nested = parseNestedList(lines, i, indent);
      nodes[nodes.length - 1].children.push(...nested.nodes);
      i = nested.nextIndex;
      continue;
    }

    nodes.push({
      ordered: Boolean(numMatch),
      num: numMatch ? numMatch[1] : undefined,
      text: numMatch ? numMatch[2].trim() : bulletMatch![1].trim(),
      children: [],
    });
    i += 1;
  }

  return { nodes, nextIndex: i };
}

/** Decide whether an ordered list represents procedural steps/fields worth card styling. */
function isProceduralList(items: ProcedureStepItem[]): boolean {
  if (items.length < 2) return false;
  const titledCount = items.filter((item) => Boolean(item.title)).length;
  const multilineCount = items.filter((item) => item.bodyLines.length > 1).length;
  const actionCount = items.filter((item) =>
    /^(click|open|select|enter|go to|navigate|log\s?in|submit|upload|verify|choose|fill|confirm|review|prepare|create|add|save|route|approve|download|check|ensure|attach)\b/i.test(
      (item.title ?? '') || (item.bodyLines[0] ?? '')
    )
  ).length;
  return titledCount >= 1 || multilineCount >= 1 || actionCount >= 2 || items.length >= 3;
}

const CodeBlock: React.FC<{ language: string; content: string }> = ({ language, content }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[#1E293B] bg-[#0B1F46] text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#102A5C] px-3.5 py-1.5 text-[11px] font-medium text-slate-200">
        <span className="font-mono uppercase tracking-wider">{language || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="h-3 w-3 text-[#86EFAC]" /> : <Copy className="h-3 w-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[12.5px] leading-relaxed">
        <code className="font-mono">{content}</code>
      </pre>
    </div>
  );
};

function parseAnswerBlocks(text: string): {
  blocks: AnswerBlock[];
  importantNotes: ImportantNoteItem[];
} {
  const rawLines = formatAssistantAnswer(text).split('\n');
  const blocks: AnswerBlock[] = [];
  const importantNotes: ImportantNoteItem[] = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const rawLine = rawLines[i];
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // 1. Fenced code blocks
    const fenceMatch = trimmed.match(/^```([A-Za-z0-9_+-]*)$/);
    if (fenceMatch) {
      const codeLang = fenceMatch[1] || '';
      const codeLines: string[] = [];
      i += 1;
      while (i < rawLines.length && !rawLines[i].trim().startsWith('```')) {
        codeLines.push(rawLines[i]);
        i += 1;
      }
      blocks.push({ kind: 'code', language: codeLang, content: codeLines.join('\n') });
      continue;
    }

    // 2. Horizontal rule
    if (/^---+$/.test(trimmed)) {
      blocks.push({ kind: 'hr' });
      continue;
    }

    // 3. Blockquotes
    if (/^>\s?/.test(trimmed)) {
      const quoteLines: string[] = [];
      let j = i;
      while (j < rawLines.length && /^>\s?/.test(rawLines[j].trim())) {
        quoteLines.push(rawLines[j].trim().replace(/^>\s?/, ''));
        j += 1;
      }
      blocks.push({ kind: 'blockquote', lines: quoteLines });
      i = j - 1;
      continue;
    }

    // 4. Markdown tables
    const header = parseMarkdownTableRow(trimmed);
    const nextTrimmed = rawLines[i + 1]?.trim();
    if (header.length > 1 && nextTrimmed && isMarkdownTableSeparator(nextTrimmed)) {
      const rows: string[][] = [];
      i += 2;
      while (i < rawLines.length && rawLines[i].trim().includes('|')) {
        rows.push(parseMarkdownTableRow(rawLines[i]));
        i += 1;
      }
      i -= 1;
      blocks.push({ kind: 'table', headers: header, rows });
      continue;
    }

    // 5. Headings (H1 - H6)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2].trim();

      // Explicit note/warning/important heading becomes ImportantInformation callout
      if (/^(important\s+information|important\s+note|warning|caution|note)$/i.test(headingText)) {
        const noteLines: string[] = [];
        let j = i + 1;
        while (j < rawLines.length) {
          const cand = rawLines[j].trim();
          if (!cand) {
            j += 1;
            continue;
          }
          if (/^#{1,6}\s+/.test(cand) || /^---+$/.test(cand)) break;
          noteLines.push(cand);
          j += 1;
        }
        if (noteLines.length > 0) {
          importantNotes.push({
            label: headingText,
            isWarning: /warning|caution/i.test(headingText),
            text: noteLines.join(' '),
          });
          i = j - 1;
          continue;
        }
      }

      blocks.push({ kind: 'heading', level, text: headingText });
      continue;
    }

    // 6. Inline Important / Note / Warning / Caution / Requirement / Tip callouts
    const calloutMatch = trimmed.match(
      /^(?:\*\*)?(Important Information|Important|Note|Warning|Caution|Requirement|Mandatory|Attention|Tip)(?:\*\*)?\s*:\s*(.+)$/i
    );
    if (calloutMatch) {
      const label = calloutMatch[1];
      const isWarning = /warning|caution|attention/i.test(label);
      importantNotes.push({ label, isWarning, text: calloutMatch[2].trim() });
      continue;
    }

    // 7. Ordered list (with multiline continuation & nested sub-items)
    const topIndent = getIndent(rawLine);
    const numMatch = trimmed.match(/^(?:\*\*)?(\d+)[.)](?:\*\*)?\s+(.*)$/);
    if (numMatch && !/^\d+\.\s+.*(Status|Guide|Procedure|Guidelines|Examination):\s*$/i.test(trimmed)) {
      const items: ProcedureStepItem[] = [];
      let j = i;
      while (j < rawLines.length) {
        const line = rawLines[j];
        const t = line.trim();
        if (!t) {
          j += 1;
          continue;
        }
        const ind = getIndent(line);
        const m = t.match(/^(?:\*\*)?(\d+)[.)](?:\*\*)?\s+(.*)$/);
        if (m && ind === topIndent) {
          const { title, body } = splitNumberedTitleAndBody(m[2]);
          const currentItem: ProcedureStepItem = {
            num: m[1],
            title,
            bodyLines: body ? [body] : [],
            subItems: [],
          };
          items.push(currentItem);
          j += 1;

          while (j < rawLines.length) {
            const contRaw = rawLines[j];
            const contTrimmed = contRaw.trim();
            if (!contTrimmed) break;
            const contIndent = getIndent(contRaw);

            // Indented nested list inside this numbered item
            if (contIndent > topIndent && /^(?:[-*•]|(?:\*\*)?\d+[.)](?:\*\*)?)\s+/.test(contTrimmed)) {
              const nested = parseNestedList(rawLines, j, contIndent);
              currentItem.subItems = [...(currentItem.subItems || []), ...nested.nodes];
              j = nested.nextIndex;
              continue;
            }

            if (isStructuralLine(contTrimmed)) break;
            currentItem.bodyLines.push(contTrimmed);
            j += 1;
          }
          continue;
        }
        break;
      }
      blocks.push({ kind: 'ordered', items, isProcedural: isProceduralList(items) });
      i = j - 1;
      continue;
    }

    // 8. Unordered list (supports nested sub-lists)
    if (/^[-*•]\s+/.test(trimmed)) {
      const parsed = parseNestedList(rawLines, i, topIndent);
      blocks.push({ kind: 'unordered', items: parsed.nodes });
      i = parsed.nextIndex - 1;
      continue;
    }

    // 9. Short "Step X — ..." subheading
    if (/^Step\s+\d+\s*[—–-]\s*/i.test(trimmed)) {
      blocks.push({ kind: 'heading', level: 3, text: trimmed });
      continue;
    }

    // 10. Short label ending with colon
    if (trimmed.length <= 95 && /^[^:]+:\s*$/.test(trimmed)) {
      blocks.push({ kind: 'heading', level: 4, text: trimmed.replace(/\s*:$/, ':') });
      continue;
    }

    // 11. Paragraph
    blocks.push({ kind: 'paragraph', text: trimmed });
  }

  return { blocks, importantNotes };
}

interface AnswerContentProps {
  text: string;
  language?: 'en' | 'bn';
  onOpenScreenModal?: (screenId: string) => void;
}

export const AnswerContent: React.FC<AnswerContentProps> = ({
  text,
  language = 'en',
  onOpenScreenModal,
}) => {
  const { blocks, importantNotes } = useMemo(() => parseAnswerBlocks(text), [text]);

  const renderInline = (str: string): React.ReactNode[] => {
    const tokenPattern =
      /(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|https?:\/\/[^\s<>)]+|Screen\s*[-–—:]\s*[A-Za-z0-9_.]+)/g;
    return str.split(tokenPattern).map((part, i) => {
      if (!part) return null;

      // Markdown link
      const mdLink = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (mdLink && isSafeHref(mdLink[2])) {
        return (
          <a
            key={i}
            href={mdLink[2].trim()}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#155EEF] underline decoration-blue-300 underline-offset-2 transition-colors hover:text-[#0B1F46] hover:decoration-[#0B1F46]"
          >
            {mdLink[1]}
          </a>
        );
      }

      // Bold
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={i} className="font-semibold text-[#0B1F46]">
            {part.slice(2, -2)}
          </strong>
        );
      }

      // Italic
      if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
        return (
          <em key={i} className="italic text-[#334155]">
            {part.slice(1, -1)}
          </em>
        );
      }

      // Inline code
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code
            key={i}
            className="rounded-md border border-[#E2E8F0] bg-[#F3F7FD] px-1.5 py-0.5 font-mono text-[12px] font-medium text-[#155EEF]"
          >
            {part.slice(1, -1)}
          </code>
        );
      }

      // Bare URL
      if (/^https?:\/\/[^\s<>)]+$/i.test(part)) {
        const cleanUrl = part.replace(/[.,;:]+$/, '');
        const trailing = part.slice(cleanUrl.length);
        return (
          <React.Fragment key={i}>
            <a
              href={cleanUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all font-medium text-[#155EEF] underline decoration-blue-300 underline-offset-2 transition-colors hover:text-[#0B1F46]"
            >
              {cleanUrl}
            </a>
            {trailing}
          </React.Fragment>
        );
      }

      // Portal screen reference link
      if (/^Screen\s*[-–—:]\s*[A-Za-z0-9_.]+/i.test(part)) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => onOpenScreenModal && onOpenScreenModal(part)}
            className="mx-1 inline-flex items-center gap-1 rounded-md border border-[#BFDBFE] bg-[#F3F7FD] px-1.5 py-0.5 text-[12.5px] font-medium text-[#155EEF] transition-colors hover:bg-blue-100"
            title={`View ${part}`}
          >
            <Monitor className="h-3 w-3" />
            <span>{part}</span>
          </button>
        );
      }

      return <React.Fragment key={i}>{part}</React.Fragment>;
    });
  };

  const renderNestedList = (nodes: NestedListNode[], depth = 0): React.ReactNode => {
    const isAllOrdered = nodes.every((n) => n.ordered);
    const ListTag = isAllOrdered ? 'ol' : 'ul';
    return (
      <ListTag
        className={`${depth === 0 ? 'my-2 space-y-1.5 pl-1' : 'mt-1.5 space-y-1 pl-4 border-l border-[#E2E8F0]'}`}
      >
        {nodes.map((node, idx) => (
          <li key={idx} className="leading-relaxed text-[#334155]">
            <div className="flex items-start gap-2.5">
              {node.ordered ? (
                <span className="shrink-0 font-semibold text-[#155EEF]">
                  {node.num ?? idx + 1}.
                </span>
              ) : (
                <span
                  aria-hidden="true"
                  className={`mt-2.5 shrink-0 rounded-full ${
                    depth === 0
                      ? 'h-1.5 w-1.5 bg-[#155EEF]'
                      : 'h-1.5 w-1.5 border border-[#155EEF] bg-white'
                  }`}
                />
              )}
              <div className="min-w-0 flex-1">
                <span>{renderInline(node.text)}</span>
                {node.children.length > 0 && renderNestedList(node.children, depth + 1)}
              </div>
            </div>
          </li>
        ))}
      </ListTag>
    );
  };

  return (
    <div className="min-w-0 space-y-3 break-words [overflow-wrap:anywhere]">
      {blocks.map((block, idx) => {
        switch (block.kind) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h1
                  key={`h1-${idx}`}
                  className="text-[20px] font-bold tracking-tight text-[#0B1F46] sm:text-[22px]"
                >
                  {renderInline(block.text)}
                </h1>
              );
            }
            if (block.level === 2) {
              return (
                <h2
                  key={`h2-${idx}`}
                  className="pt-1 text-[18px] font-bold tracking-tight text-[#0B1F46] sm:text-[19px]"
                >
                  {renderInline(block.text)}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3
                  key={`h3-${idx}`}
                  className="pt-1.5 text-[15.5px] font-bold tracking-tight text-[#0B1F46]"
                >
                  {renderInline(block.text)}
                </h3>
              );
            }
            return (
              <h4 key={`h4-${idx}`} className="pt-1 text-[14px] font-semibold text-[#0B1F46]">
                {renderInline(block.text)}
              </h4>
            );
          }

          case 'paragraph':
            return (
              <p key={`p-${idx}`} className="leading-7 text-[#334155]">
                {renderInline(block.text)}
              </p>
            );

          case 'blockquote':
            return (
              <blockquote
                key={`bq-${idx}`}
                className="my-2.5 rounded-r-xl border-l-4 border-[#155EEF] bg-[#F3F7FD] px-4 py-3 text-[14px] italic leading-6 text-[#334155]"
              >
                {block.lines.map((line, lineIdx) => (
                  <p key={lineIdx}>{renderInline(line)}</p>
                ))}
              </blockquote>
            );

          case 'ordered':
            if (block.isProcedural) {
              return (
                <ol key={`ord-${idx}`} className="my-2 space-y-2.5 pl-0">
                  {block.items.map((item, itemIdx) => (
                    <ProcedureStepCard
                      key={`${item.num}-${itemIdx}`}
                      item={item}
                      renderInline={renderInline}
                      renderSubItems={(sub) => renderNestedList(sub, 1)}
                    />
                  ))}
                </ol>
              );
            }
            return (
              <ol key={`ord-plain-${idx}`} className="my-2 space-y-1.5 pl-1">
                {block.items.map((item, itemIdx) => (
                  <li key={`${item.num}-${itemIdx}`} className="flex items-start gap-2.5 leading-relaxed text-[#334155]">
                    <span className="shrink-0 font-semibold text-[#155EEF]">{item.num}.</span>
                    <div className="min-w-0 flex-1 space-y-1">
                      {item.title && (
                        <p>
                          <strong className="font-semibold text-[#0B1F46]">
                            {renderInline(item.title)}
                          </strong>
                          {item.bodyLines[0] ? ` — ` : ''}
                          {item.bodyLines[0] ? renderInline(item.bodyLines[0]) : null}
                        </p>
                      )}
                      {(item.title ? item.bodyLines.slice(1) : item.bodyLines).map((line, lIdx) => (
                        <p key={lIdx}>{renderInline(line)}</p>
                      ))}
                      {item.subItems && item.subItems.length > 0 && renderNestedList(item.subItems, 1)}
                    </div>
                  </li>
                ))}
              </ol>
            );

          case 'unordered':
            return <React.Fragment key={`ul-${idx}`}>{renderNestedList(block.items, 0)}</React.Fragment>;

          case 'table':
            return (
              <div
                key={`table-${idx}`}
                className="my-4 max-w-full overflow-hidden rounded-xl border border-[#E2E8F0] bg-white"
              >
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[480px] border-collapse text-left text-[13px]">
                    <thead className="bg-[#F3F7FD] text-[#0B1F46]">
                      <tr>
                        {block.headers.map((cell, cellIndex) => (
                          <th
                            key={`th-${cellIndex}`}
                            scope="col"
                            className="border-b border-[#E2E8F0] px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide"
                          >
                            {renderInline(cell)}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, rowIndex) => (
                        <tr
                          key={`tr-${rowIndex}`}
                          className="odd:bg-white even:bg-[#F8FAFD] transition-colors hover:bg-[#F3F7FD]/70"
                        >
                          {block.headers.map((_, cellIndex) => (
                            <td
                              key={`td-${cellIndex}`}
                              className="border-b border-[#E2E8F0]/70 px-4 py-2.5 align-top leading-5 text-[#334155]"
                            >
                              {renderInline(row[cellIndex] ?? '')}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );

          case 'code':
            return <CodeBlock key={`code-${idx}`} language={block.language} content={block.content} />;

          case 'hr':
            return <hr key={`hr-${idx}`} className="my-3 border-[#E2E8F0]" />;

          default:
            return null;
        }
      })}

      <ImportantInformation
        notes={importantNotes}
        language={language}
        renderInline={renderInline}
      />
    </div>
  );
};
