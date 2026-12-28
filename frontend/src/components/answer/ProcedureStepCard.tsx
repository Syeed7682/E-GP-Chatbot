import React from 'react';
import {
  Banknote,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  Globe,
  Hash,
  Languages,
  Lock,
  Scale,
  Users,
} from 'lucide-react';

export interface NestedListNode {
  ordered: boolean;
  num?: string;
  text: string;
  children: NestedListNode[];
}

export interface ProcedureStepItem {
  num: string;
  title?: string;
  bodyLines: string[];
  subItems?: NestedListNode[];
}

interface ProcedureStepCardProps {
  item: ProcedureStepItem;
  renderInline: (text: string) => React.ReactNode[];
  renderSubItems?: (items: NestedListNode[]) => React.ReactNode;
}

const getStepIcon = (text: string) => {
  const lower = text.toLowerCase();
  if (/password|login|otp|captcha|nid|token|security|auth|encrypt|credential/.test(lower)) {
    return Lock;
  }
  if (/number|code|reference|id\b|tin\b|bin\b|serial|license|licence|registration no/.test(lower)) {
    return Hash;
  }
  if (/bangla|bengali|language|translate|unicode/.test(lower)) {
    return Languages;
  }
  if (/company|organization|organisation|office|address|entity|firm|ministry|department/.test(lower)) {
    return Building2;
  }
  if (/legal|status|law|act|rule|ppr|ppa|debar|suspend|compliance|regulation/.test(lower)) {
    return Scale;
  }
  if (/owner|ownership|beneficial|member|committee|tec|toc|poc|hope|user|authorized|representative/.test(lower)) {
    return Users;
  }
  if (/date|time|deadline|schedule|validity|period|day|month|year|meeting/.test(lower)) {
    return Calendar;
  }
  if (/fee|price|payment|cost|bdt|bank|guarantee|e-bg|amount|budget|bill|invoice/.test(lower)) {
    return Banknote;
  }
  if (/portal|website|url|eprocure|browser|link|online/.test(lower)) {
    return Globe;
  }
  if (/verify|verification|approve|approval|confirm|submit|match|valid|complete/.test(lower)) {
    return FileCheck2;
  }
  if (/document|certificate|report|boq|form|upload|attach|tender|notice|app\b|package/.test(lower)) {
    return ClipboardList;
  }
  return CheckCircle2;
};

export const ProcedureStepCard: React.FC<ProcedureStepCardProps> = ({
  item,
  renderInline,
  renderSubItems,
}) => {
  const combined = `${item.title ?? ''} ${item.bodyLines.join(' ')}`;
  const Icon = getStepIcon(combined);

  return (
    <li className="flex list-none items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F3F7FD]/70 px-3.5 py-3 transition-colors hover:border-[#155EEF]/35 hover:bg-[#F3F7FD] sm:gap-3.5 sm:px-4 sm:py-3.5">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#155EEF] text-xs font-bold text-white"
      >
        {item.num}
      </span>

      <div className="min-w-0 flex-1 space-y-1">
        {item.title && (
          <div className="flex items-center gap-1.5">
            <Icon className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
            <p className="text-[14.5px] font-semibold leading-snug text-[#0B1F46]">
              {renderInline(item.title)}
            </p>
          </div>
        )}
        {item.bodyLines.map((line, lineIdx) => (
          <p key={lineIdx} className="text-[14px] leading-6 text-[#334155]">
            {renderInline(line)}
          </p>
        ))}
        {item.subItems && item.subItems.length > 0 && renderSubItems && (
          <div className="pt-1.5">{renderSubItems(item.subItems)}</div>
        )}
      </div>

      {!item.title && (
        <Icon className="mt-1 hidden h-4 w-4 shrink-0 text-[#155EEF]/55 sm:block" />
      )}
    </li>
  );
};
