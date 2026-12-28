import React from 'react';
import { Info, AlertTriangle } from 'lucide-react';

export interface ImportantNoteItem {
  label: string;
  isWarning: boolean;
  text: string;
}

interface ImportantInformationProps {
  notes: ImportantNoteItem[];
  language: 'en' | 'bn';
  renderInline: (text: string) => React.ReactNode[];
}

export const ImportantInformation: React.FC<ImportantInformationProps> = ({
  notes,
  language,
  renderInline,
}) => {
  if (!notes || notes.length === 0) return null;

  const hasWarning = notes.some((n) => n.isWarning);

  return (
    <section
      aria-label={language === 'en' ? 'Important Information' : 'গুরুত্বপূর্ণ তথ্য'}
      className="mt-4 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3.5 text-[#14532D]"
    >
      <div className="flex items-start gap-2.5">
        {hasWarning ? (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
        ) : (
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
        )}
        <div className="min-w-0 flex-1 space-y-1.5">
          <h4 className="text-[13px] font-bold tracking-tight text-[#15803D]">
            {language === 'en' ? 'Important Information' : 'গুরুত্বপূর্ণ তথ্য'}
          </h4>
          {notes.map((note, idx) => (
            <p key={idx} className="text-[13.5px] leading-6 text-[#1E3A2A]">
              {notes.length > 1 && (
                <strong className="mr-1 font-semibold text-[#15803D]">{note.label}:</strong>
              )}
              {renderInline(note.text)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
};
