import React, { useMemo } from 'react';
import { ChatMessage } from '../../types/egp';
import { extractInlineSourceReferences } from '../../utils/answerFormatting';
import { AnswerHeader, VerificationStatus } from './AnswerHeader';
import { AnswerContent } from './AnswerContent';
import { SourceAttribution } from './SourceAttribution';

export interface OfficialAnswerCardProps {
  message: ChatMessage;
  language: 'en' | 'bn';
  onOpenScreenModal?: (screenId: string) => void;
}

export const OfficialAnswerCard: React.FC<OfficialAnswerCardProps> = ({
  message,
  language,
  onOpenScreenModal,
}) => {
  const { body, sourceLines } = useMemo(
    () => extractInlineSourceReferences(message.text),
    [message.text]
  );

  const sources = message.sources || [];
  const validSourceCount = sources.filter(
    (s) => (s.source && s.source.trim()) || s.page != null || s.question_number != null
  ).length;

  const verificationStatus: VerificationStatus =
    validSourceCount > 0
      ? 'verified_source'
      : message.answered_offline
        ? 'manual_grounded'
        : 'unverified';

  return (
    <article className="w-full max-w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-[0_6px_24px_-12px_rgba(11,31,70,0.12)]">
      <AnswerHeader
        timestamp={message.timestamp}
        language={language}
        verificationStatus={verificationStatus}
        sourceCount={validSourceCount}
      />

      <div className="chat-answer px-4 py-4 sm:px-6 sm:py-5">
        <AnswerContent
          text={body}
          language={language}
          onOpenScreenModal={onOpenScreenModal}
        />
      </div>

      <SourceAttribution
        sources={sources}
        inlineSourceLines={sourceLines}
        language={language}
      />
    </article>
  );
};
