import React from 'react';
import { ShieldCheck, BookOpen, MessageSquareText } from 'lucide-react';

export type VerificationStatus = 'verified_source' | 'manual_grounded' | 'unverified';

interface AnswerHeaderProps {
  timestamp: number;
  language: 'en' | 'bn';
  verificationStatus: VerificationStatus;
  sourceCount: number;
}

export const AnswerHeader: React.FC<AnswerHeaderProps> = ({
  timestamp,
  language,
  verificationStatus,
  sourceCount,
}) => {
  const formattedTime = new Date(timestamp).toLocaleTimeString(
    language === 'bn' ? 'bn-BD' : 'en-US',
    { hour: '2-digit', minute: '2-digit' }
  );

  const badgeConfig =
    verificationStatus === 'verified_source'
      ? {
          label:
            language === 'en'
              ? `Verified Source${sourceCount > 1 ? ` · ${sourceCount}` : ''}`
              : `যাচাইকৃত উৎস${sourceCount > 1 ? ` · ${sourceCount}` : ''}`,
          className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
          Icon: ShieldCheck,
        }
      : verificationStatus === 'manual_grounded'
        ? {
            label: language === 'en' ? 'Manual Grounded' : 'ম্যানুয়াল ভিত্তিক',
            className: 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]',
            Icon: BookOpen,
          }
        : {
            label: language === 'en' ? 'No Source Metadata' : 'উৎস তথ্য অনুপস্থিত',
            className: 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]',
            Icon: MessageSquareText,
          };

  const BadgeIcon = badgeConfig.Icon;

  return (
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] bg-white px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E2E8F0] bg-white p-0.5">
          <img
            src="/govt-seal.png"
            alt="Government of Bangladesh seal"
            className="h-full w-full rounded-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0B1F46]">
            {language === 'en' ? 'OFFICIAL ASSISTANT' : 'অফিসিয়াল সহায়িকা'}
          </p>
          <time
            className="block text-[11px] text-[#64748B]"
            dateTime={new Date(timestamp).toISOString()}
          >
            {formattedTime}
          </time>
        </div>
      </div>

      <span
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10.5px] font-semibold ${badgeConfig.className}`}
      >
        <BadgeIcon className="h-3.5 w-3.5" />
        <span>{badgeConfig.label}</span>
      </span>
    </header>
  );
};
