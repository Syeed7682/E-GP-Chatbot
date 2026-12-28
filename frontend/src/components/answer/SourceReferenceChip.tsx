import React from 'react';
import { FileText } from 'lucide-react';
import { ChatSourceCitation } from '../../types/egp';

interface SourceReferenceChipProps {
  citation: ChatSourceCitation;
  language: 'en' | 'bn';
  isClickable: boolean;
  isActive: boolean;
  onClick?: () => void;
}

export const SourceReferenceChip: React.FC<SourceReferenceChipProps> = ({
  citation,
  language,
  isClickable,
  isActive,
  onClick,
}) => {
  const rawName = (citation.source || '').trim();
  const displayName = rawName || (language === 'en' ? 'Manual Source' : 'ম্যানুয়াল উৎস');

  const metaParts: string[] = [];
  if (citation.page != null) {
    metaParts.push(language === 'en' ? `Page ${citation.page}` : `পৃষ্ঠা ${citation.page}`);
  }
  if (citation.source_type === 'qa' && citation.question_number != null) {
    metaParts.push(`Q${citation.question_number}`);
  }

  const label = metaParts.length > 0 ? `${displayName} · ${metaParts.join(' · ')}` : displayName;

  const content = (
    <>
      <FileText
        className={`h-3 w-3 shrink-0 ${isActive ? 'text-white' : 'text-[#155EEF]'}`}
      />
      <span className="truncate font-medium">{displayName}</span>
      {metaParts.length > 0 && (
        <>
          <span className={isActive ? 'text-white/60' : 'text-[#94A3B8]'}>·</span>
          <span
            className={`shrink-0 font-mono text-[10.5px] font-semibold ${
              isActive ? 'text-white' : 'text-[#155EEF]'
            }`}
          >
            {metaParts.join(' · ')}
          </span>
        </>
      )}
    </>
  );

  const tooltip = citation.snippet ? `${label} — ${citation.snippet}` : label;

  if (isClickable && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title={tooltip}
        aria-pressed={isActive}
        className={`inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] transition-colors ${
          isActive
            ? 'border-[#155EEF] bg-[#155EEF] text-white'
            : 'border-[#E2E8F0] bg-white text-[#0B1F46] hover:border-[#155EEF]/50 hover:bg-[#F3F7FD]'
        }`}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      title={tooltip}
      className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1 text-[11px] text-[#0B1F46]"
    >
      {content}
    </span>
  );
};
