import React from 'react';
import { ChevronDown, ChevronUp, Image as ImageIcon, Phone } from 'lucide-react';

interface AnswerActionsProps {
  language: 'en' | 'bn';
  hasScenario: boolean;
  scenarioLabel: string;
  openPanel: 'scenario' | 'helpdesk' | null;
  onTogglePanel: (panel: 'scenario' | 'helpdesk') => void;
}

export const AnswerActions: React.FC<AnswerActionsProps> = ({
  language,
  hasScenario,
  scenarioLabel,
  openPanel,
  onTogglePanel,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {hasScenario && (
        <button
          type="button"
          onClick={() => onTogglePanel('scenario')}
          aria-expanded={openPanel === 'scenario'}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            openPanel === 'scenario'
              ? 'border-[#155EEF] bg-[#155EEF] text-white'
              : 'border-[#E2E8F0] bg-white text-[#155EEF] hover:border-[#155EEF]/45 hover:bg-[#F3F7FD]'
          }`}
        >
          <ImageIcon className="h-3 w-3 shrink-0" />
          <span>{scenarioLabel}</span>
          {openPanel === 'scenario' ? (
            <ChevronUp className="h-3 w-3 shrink-0" />
          ) : (
            <ChevronDown className="h-3 w-3 shrink-0" />
          )}
        </button>
      )}

      <button
        type="button"
        onClick={() => onTogglePanel('helpdesk')}
        aria-expanded={openPanel === 'helpdesk'}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
          openPanel === 'helpdesk'
            ? 'border-[#15803D] bg-[#15803D] text-white'
            : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#86EFAC] hover:bg-[#F0FDF4] hover:text-[#15803D]'
        }`}
      >
        <Phone className="h-3 w-3 shrink-0" />
        <span>{language === 'en' ? 'Contact Helpdesk' : 'হেল্পডেস্ক'}</span>
        {openPanel === 'helpdesk' ? (
          <ChevronUp className="h-3 w-3 shrink-0" />
        ) : (
          <ChevronDown className="h-3 w-3 shrink-0" />
        )}
      </button>
    </div>
  );
};
