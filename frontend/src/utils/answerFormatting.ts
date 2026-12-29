const INLINE_SOURCE_LINE_RE =
  /^\s*(?:>\s*)?(?:📖\s*)?[*_]{0,2}(?:Source\s+References?|Sources?|References?)[*_]{0,2}\s*[:–—-]\s*(.+)$/i;

/**
 * Extracts inline Source / Source Reference lines before prose formatting strips
 * page numbers, so the footer can render them cleanly inside its Source button.
 */
export function extractInlineSourceReferences(text: string): {
  body: string;
  sourceLines: string[];
} {
  const sourceLines: string[] = [];
  const bodySegments: string[] = [];

  // Do not inspect inside fenced code blocks.
  const segments = text.includes('```') ? text.split(/(```[\s\S]*?```)/g) : [text];

  for (const segment of segments) {
    if (segment.startsWith('```') && segment.endsWith('```')) {
      bodySegments.push(segment);
      continue;
    }

    const withBreaks = segment.replace(
      /([.!?)\]"”’])[ \t]+(?=(?:>\s*)?(?:📖\s*)?[*_]{0,2}(?:Source\s+References?|Sources?|References?)[*_]{0,2}\s*[:–—-])/gi,
      '$1\n'
    );
    const keptLines: string[] = [];

    for (const line of withBreaks.split(/\r?\n/)) {
      const match = line.match(INLINE_SOURCE_LINE_RE);
      if (match) {
        const cleaned = match[1]
          .replace(/[*_`]+/g, '')
          .replace(/\s+/g, ' ')
          .trim();
        if (cleaned && !sourceLines.some((s) => s.toLowerCase() === cleaned.toLowerCase())) {
          sourceLines.push(cleaned);
        }
      } else {
        keptLines.push(line);
      }
    }

    bodySegments.push(keptLines.join('\n'));
  }

  return {
    body: bodySegments.join(''),
    sourceLines,
  };
}

export function formatAssistantAnswer(text: string): string {
  // Preserve fenced code blocks verbatim so markdown code formatting is never altered.
  if (text.includes('```')) {
    const segments = text.split(/(```[\s\S]*?```)/g);
    return segments
      .map((segment) =>
        segment.startsWith('```') && segment.endsWith('```')
          ? segment.trim()
          : formatProseSegment(segment)
      )
      .filter(Boolean)
      .join('\n\n');
  }
  return formatProseSegment(text);
}

function formatProseSegment(text: string): string {
  const repairedWoeTable = repairWoeTable(text);
  // Normalize common malformed list markers produced by older model responses
  // before the custom Markdown renderer receives the answer.
  const normalizedLists = repairedWoeTable
    .replace(/^(\s*)[•·▪◦]\s*/gm, '$1- ')
    .replace(/^(\s*)-\s*[•·▪◦]\s*/gm, '$1- ')
    .replace(/^(\s*)(\d+)(?=\*\*)/gm, '$1$2. ')
    .replace(/^(\s*)(\d+)(?=[A-Z])/gm, '$1$2. ');

  const normalizedTables = normalizedLists
    .replace(/^(\s*)(\d+)\.\s+\2(?=[A-Z])/gm, '$1$2. ')
    .replace(/^(?!\s*\|)([^|\n]*\|[^|\n]*\|.*)$/gm, '| $1 |');

  const withoutBoilerplate = normalizedTables
    // Keep sources for the dedicated source-reference panel, not in answer text.
    .replace(/([.!?)\]"”’])[ \t]+(?=(?:>\s*)?(?:📖\s*)?[*_]{0,2}(?:Source\s+References?|Sources?|References?)[*_]{0,2}\s*[:–—-])/gi, '$1\n')
    .replace(/^\s*(?:>\s*)?(?:📖\s*)?[*_]{0,2}(?:Source\s+References?|Sources?|References?)[*_]{0,2}\s*[:–—-].*$/gim, '')
    .replace(/^\s*📷\s*[*_]{0,2}Refer to portal screens?[*_]{0,2}\s*:.*$/gim, '')
    .replace(/^\s*#{1,6}\s*(?:📋\s*)?(?:Key Details|Answer|Response)\s*:?\s*$/gim, '')
    .replace(/^\s*📋\s*$/gm, '')
    .replace(/^Great question!\s*Here(?:'|’)s what the official e-GP manual says about [^:\n]+:\s*/i, '')
    .replace(/Would you like me to explain[^?\n]*\??[^\n]*/gi, '')
    .replace(/Let me know if you(?:'|’)d like[^.\n]*\.?/gi, '')
    .replace(/\*{0,2}\(?\s*pages?\s+\d+(?:\s*[-–—,]\s*\d+)*\s*\)?\*{0,2}/gi, '')
    .replace(/^\s*---+\s*$/gm, '');

  // Split procedures that arrive inline, such as "(1) ... (2) ... (3) ...".
  const structuredText = withoutBoilerplate
    // Repair headings and source labels that arrive inline with prose.
    .replace(/\s+(?=#{1,6}\s)/g, '\n')
    .replace(/\s+(?=\*{0,2}Source\s*:)/gi, '\n')
    .replace(/^\s*\*{0,2}Answer\s*:\s*\*{0,2}\s*/i, '')
    // Put bold table rows on separate lines when the model omits line breaks.
    .replace(/\s+(?=\*\*[A-Z][^*]+\*\*\s*\|)/g, '\n')
    // Repair line wrapping inside Markdown table headers.
    .replace(/\|\s*When WOE\s*=\s*\n\s*\*\*Yes\*\*/gi, '| When WOE = **Yes**')
    .replace(/\|\s*When WOE\s*=\s*\n\s*\*\*No\s*\/\s*Not applicable\*\*/gi, '| When WOE = **No / Not applicable**')
    // Normalize mixed bullet markers such as "- •The ...".
    .replace(/(^|\n)\s*-\s*[•·▪◦]\s*/g, '$1- ')
    .replace(/\s+\((\d{1,2})\)\s+/g, '\n$1. ')
    .replace(/([.!?)"”’])\s+(?=\d{1,2}\.\s+(?:\*\*)?[A-Z])/g, '$1\n')
    .replace(/\s+(?=>\s*\*?\*?Source\s*:)/gi, '\n')
    .replace(/\s+(Note|Important|Warning|Requirement|Tip):\s+/gi, '\n$1: ');

  const lines = structuredText
    .split(/\r?\n/)
    .map((line) => line.replace(/\t/g, '  ').trimEnd())
    .filter((line) => line.trim().length > 0);
  const balancedMarkdownLines = lines.map((line) => {
    const indentMatch = line.match(/^(\s*)/);
    const indent = indentMatch ? indentMatch[1] : '';
    let balancedLine = line.trim();
    const boldMarkers = balancedLine.match(/\*\*/g) || [];

    if (boldMarkers.length % 2 !== 0) {
      const unmatchedBoldMarker = balancedLine.lastIndexOf('**');
      balancedLine = `${balancedLine.slice(0, unmatchedBoldMarker)}${balancedLine.slice(unmatchedBoldMarker + 2)}`;
    }

    const singleAsteriskMarkers = balancedLine.replace(/\*\*/g, '').match(/\*/g) || [];
    if (singleAsteriskMarkers.length % 2 !== 0) {
      let unmatchedItalicMarker = -1;
      for (let index = balancedLine.length - 1; index >= 0; index -= 1) {
        if (
          balancedLine[index] === '*' &&
          balancedLine[index - 1] !== '*' &&
          balancedLine[index + 1] !== '*'
        ) {
          unmatchedItalicMarker = index;
          break;
        }
      }

      if (unmatchedItalicMarker >= 0) {
        balancedLine = `${balancedLine.slice(0, unmatchedItalicMarker)}${balancedLine.slice(unmatchedItalicMarker + 1)}`;
      }
    }

    return `${indent}${balancedLine.trim()}`;
  });
  const hadListItems = balancedMarkdownLines.some((line) =>
    /^\s*(?:(?:\*\*)?\d+(?:\.\d+)*[.)](?:\*\*)?|[-*•]|>)\s+/.test(line)
  );
  const hadTableRows = balancedMarkdownLines.some((line) => /^\s*\|.*\|\s*$/.test(line));
  const cleanedLines = balancedMarkdownLines
    .map((line) => {
      const indentMatch = line.match(/^(\s*)/);
      const rawIndent = indentMatch ? indentMatch[1] : '';
      const trimmedLine = line.trim();
      const preserveMarkdownPrefix = /^(?:\|\s*|[-*•]\s|#{1,6}\s|>\s?|\*\*|\d+[.)]\s)/.test(trimmedLine);
      const cleanedLine = trimmedLine
        .replace(/^Screen\s*[-–—:]\s*[A-Za-z0-9.]+\s+\d+(?:\.\d+)*\s*/i, '')
        .replace(/^Screen\s*[-–—:]\s*[A-Za-z0-9.]+\s*/i, '')
        .replace(/^\(?As shown in Screen\s*[-–—:]\s*[A-Za-z0-9.]+\)?[.!]?\s*$/i, '')
        .replace(/\s*\(?\s*Page\s+\d+(?:\s*[-–—,]\s*\d+)*\s*\)?/gi, '')
        .replace(/\s+within the login\.?$/i, '')
        .replace(/\s+/g, ' ')
        .trim();
      // Keep Unicode letters such as Bangla; only remove leading punctuation/symbol noise.
      const normalized = preserveMarkdownPrefix ? cleanedLine : cleanedLine.replace(/^[\p{P}\p{S}\s]+/u, '');
      const isListOrNested = /^(?:[-*•]\s|\d+[.)]\s|>\s?)/.test(normalized);
      return normalized ? `${isListOrNested ? rawIndent : ''}${normalized}` : '';
    })
    .filter((line) => line.trim().length > 0)
    .filter((line) => !/^This message signifies\b/i.test(line.trim()))
    .filter((line) => !/^[a-z]\s+Changed successfully/.test(line.trim()))
    .filter((line) => !/^\(?As shown in Screen\b/i.test(line.trim()));

  const uniqueLines = cleanedLines.filter((line, index) => {
    const trimmedCandidate = line.trim().toLowerCase();
    // Keep duplicate nested bullets under different parents if indented
    if (/^\s+(?:[-*•]|\d+[.)])\s+/.test(line)) return true;
    return cleanedLines.findIndex((candidate) => candidate.trim().toLowerCase() === trimmedCandidate) === index;
  });

  if (hadListItems || hadTableRows) {
    return uniqueLines.join('\n');
  }
  return uniqueLines.join('\n\n');
}

function repairWoeTable(text: string): string {
  // Models sometimes split WOE table rows across physical lines, producing
  // invalid Markdown such as a bold cell on its own line. Replace only the
  // recognizable WOE comparison table with a valid canonical table.
  if (!/Company Legal Status/i.test(text) || !/Women Owned Enterprise|\bWOE\b/i.test(text)) {
    return text;
  }

  const table = [
    '| Company Legal Status | WOE applicable? | When to select Yes |',
    '|---|---|---|',
    '| Public Limited Company | Not applicable (field disabled) | — |',
    '| Government Undertaking | Not applicable (field disabled) | — |',
    '| Proprietorship | Applicable | Select Yes only if the trade licence is issued to a woman. |',
    '| Partnership | Applicable | Select Yes if women hold more than 50% of the shares. |',
    '| Private Limited Company | Applicable | Select Yes if women hold more than 50% of the shares. |',
    '| Other (for example, sole trader or individual consultant) | Not applicable (field not shown) | — |',
  ].join('\n');

  const headerIndex = text.search(/\|\s*Company Legal Status/i);
  if (headerIndex < 0) return text;
  return `${text.slice(0, headerIndex)}${table}`;
}
