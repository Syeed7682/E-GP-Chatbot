import React, { useMemo, useState } from 'react';
import { BookOpen, FileText } from 'lucide-react';
import { ChatSourceCitation } from '../../types/egp';
import { API_BASE } from '../../services/api';
import { SourceReferenceChip } from './SourceReferenceChip';
import { AnswerActions, AnswerActionPanel } from './AnswerActions';

interface SourceAttributionProps {
  sources?: ChatSourceCitation[];
  inlineSourceLines?: string[];
  language: 'en' | 'bn';
}

const resolveManualImageUrl = (
  imagePath: string | null | undefined,
  page?: number | null
): string => {
  const fallback = page != null ? `${API_BASE}/api/manual/page/${page}/image` : '';
  if (!imagePath) return fallback;
  const value = imagePath.trim().replace(/\\/g, '/');
  if (/^https?:\/\//i.test(value)) return value;
  if (/\/api\/manual\//i.test(value)) {
    return `${API_BASE}${value.slice(value.toLowerCase().indexOf('/api/manual/'))}`;
  }
  if (/data\/structured\/images\//i.test(value) || !value.startsWith('/')) {
    const filename = value.split('/').pop();
    return filename ? `${API_BASE}/api/manual/images/${encodeURIComponent(filename)}` : fallback;
  }
  return `${API_BASE}${value}`;
};

export const SourceAttribution: React.FC<SourceAttributionProps> = ({
  sources = [],
  inlineSourceLines = [],
  language,
}) => {
  const [openPanel, setOpenPanel] = useState<AnswerActionPanel | null>(null);
  const [pageIndex, setPageIndex] = useState(0);

  // Deduplicate image/scenario sources strictly from backend metadata.
  const imageSources = useMemo(
    () =>
      Array.from(
        new Map(
          [
            ...sources.filter((s) => s.page != null && s.screen_reference),
            ...sources.filter((s) => s.page != null),
          ].map((s) => [s.page, s])
        ).values()
      ),
    [sources]
  );

  // Deduplicate compact reference chips strictly from backend metadata.
  const docCitations = useMemo(
    () =>
      Array.from(
        new Map(
          sources
            .filter((s) => (s.source && s.source.trim()) || s.page != null || s.question_number != null)
            .map((s) => {
              const key = `${s.source ?? ''}::${s.page ?? ''}::${s.question_number ?? ''}`;
              return [key, s];
            })
        ).values()
      ).slice(0, 8),
    [sources]
  );

  const activeImgSource = imageSources[pageIndex];
  const hasScenario = Boolean(activeImgSource && activeImgSource.page != null);
  const hasSourceRef = inlineSourceLines.length > 0 || docCitations.length > 0;

  const scenarioLabel = hasScenario
    ? activeImgSource.screen_reference
      ? `${language === 'en' ? 'View Scenario' : 'দৃশ্যপট দেখুন'} — ${activeImgSource.screen_reference}`
      : `${language === 'en' ? 'View Scenario' : 'দৃশ্যপট দেখুন'} — ${
          language === 'en' ? 'Page' : 'পৃষ্ঠা'
        } ${activeImgSource.page}`
    : '';

  const handleTogglePanel = (panel: AnswerActionPanel) => {
    setOpenPanel((prev) => (prev === panel ? null : panel));
  };

  const handleCitationClick = (citation: ChatSourceCitation) => {
    if (citation.page == null) return;
    const targetIdx = imageSources.findIndex((s) => s.page === citation.page);
    if (targetIdx < 0) return;
    if (openPanel === 'scenario' && pageIndex === targetIdx) {
      setOpenPanel(null);
    } else {
      setPageIndex(targetIdx);
      setOpenPanel('scenario');
    }
  };

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#F8FAFD] px-4 py-3.5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#0B1F46]">
          <BookOpen className="h-3.5 w-3.5 text-[#15803D]" />
          <span>
            {language === 'en'
              ? 'Grounded in Official Manual'
              : 'অফিসিয়াল ম্যানুয়ালের তথ্যে ভিত্তিক'}
          </span>
        </div>

        <AnswerActions
          language={language}
          hasScenario={hasScenario}
          scenarioLabel={scenarioLabel}
          hasSourceRef={hasSourceRef}
          openPanel={openPanel}
          onTogglePanel={handleTogglePanel}
        />
      </div>

      {/* Expanded Source Reference Panel */}
      {openPanel === 'source' && hasSourceRef && (
        <div className="mt-3 space-y-2.5 rounded-xl border border-[#E2E8F0] bg-white px-4 py-3 text-xs text-[#334155]">
          <div className="flex items-center gap-1.5 font-semibold text-[#0B1F46]">
            <FileText className="h-3.5 w-3.5 text-[#155EEF]" />
            <span>
              {language === 'en' ? 'Source Reference' : 'উৎস রেফারেন্স'}
            </span>
          </div>

          {inlineSourceLines.length > 0 && (
            <div className="space-y-1">
              {inlineSourceLines.map((line, idx) => (
                <p key={idx} className="leading-5 text-[#334155]">
                  {line}
                </p>
              ))}
            </div>
          )}

          {docCitations.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {docCitations.map((citation, idx) => {
                const isClickable =
                  citation.page != null && imageSources.some((s) => s.page === citation.page);
                const isActive =
                  citation.page != null && activeImgSource?.page === citation.page;

                return (
                  <SourceReferenceChip
                    key={`${citation.source ?? 'src'}-${citation.page ?? citation.question_number ?? idx}`}
                    citation={citation}
                    language={language}
                    isClickable={isClickable}
                    isActive={isActive}
                    onClick={() => handleCitationClick(citation)}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Expanded Scenario Panel (source reference chips + image viewer) */}
      {openPanel === 'scenario' && hasScenario && (
        <div className="mt-3 space-y-2.5 rounded-xl border border-[#E2E8F0] bg-white p-3">
          {docCitations.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-b border-[#E2E8F0] pb-2.5">
              {docCitations.map((citation, idx) => {
                const isClickable =
                  citation.page != null && imageSources.some((s) => s.page === citation.page);
                const isActive =
                  citation.page != null && activeImgSource?.page === citation.page;

                return (
                  <SourceReferenceChip
                    key={`${citation.source ?? 'src'}-${citation.page ?? citation.question_number ?? idx}`}
                    citation={citation}
                    language={language}
                    isClickable={isClickable}
                    isActive={isActive}
                    onClick={() => handleCitationClick(citation)}
                  />
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[#64748B]">
            <span className="font-semibold text-[#0B1F46]">
              {activeImgSource.source || (language === 'en' ? 'Official Manual' : 'অফিসিয়াল ম্যানুয়াল')}
              {activeImgSource.page != null ? ` · Page ${activeImgSource.page}` : ''}
            </span>
            {activeImgSource.screen_reference && (
              <span className="rounded bg-[#F3F7FD] px-1.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#155EEF]">
                {activeImgSource.screen_reference}
              </span>
            )}
          </div>
          <img
            src={resolveManualImageUrl(activeImgSource.image_path, activeImgSource.page)}
            alt={`Official e-GP Manual, page ${activeImgSource.page}`}
            className="mx-auto max-h-96 max-w-full rounded-lg border border-[#E2E8F0] bg-[#F3F7FD] object-contain"
            onError={() => setPageIndex((i) => Math.min(i + 1, imageSources.length - 1))}
          />
          {imageSources.length > 1 && (
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPageIndex((i) => Math.max(0, i - 1))}
                disabled={pageIndex === 0}
                className="rounded-lg border border-[#E2E8F0] bg-[#F3F7FD] px-2.5 py-1 text-xs font-medium text-[#155EEF] transition-colors hover:bg-blue-100 disabled:opacity-40"
              >
                ← Prev
              </button>
              <span className="text-xs font-medium text-[#64748B]">
                {pageIndex + 1} / {imageSources.length}
              </span>
              <button
                type="button"
                onClick={() => setPageIndex((i) => Math.min(imageSources.length - 1, i + 1))}
                disabled={pageIndex === imageSources.length - 1}
                className="rounded-lg border border-[#E2E8F0] bg-[#F3F7FD] px-2.5 py-1 text-xs font-medium text-[#155EEF] transition-colors hover:bg-blue-100 disabled:opacity-40"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      )}

      {/* Expanded Official Helpdesk Contact Panel */}
      {openPanel === 'helpdesk' && (
        <div className="mt-3 space-y-1 rounded-xl border border-[#86EFAC] bg-[#F0FDF4] px-4 py-3 text-xs leading-5 text-[#334155]">
          <p>
            📞 <strong>e-GP Helpdesk Hotline:</strong> 16575 (from any mobile network in Bangladesh)
          </p>
          <p>
            ☎️ <strong>Telephone Support:</strong> +880 9609112233 / +880 1762625528–31
          </p>
          <p>
            ✉️ <strong>Email Support:</strong>{' '}
            <a href="mailto:helpdesk@eprocure.gov.bd" className="text-[#155EEF] underline">
              helpdesk@eprocure.gov.bd
            </a>
            {' / '}
            <a href="mailto:e-gphelpdesk@cptu.gov.bd" className="text-[#155EEF] underline">
              e-gphelpdesk@cptu.gov.bd
            </a>
          </p>
          <p>
            🌐 <strong>Official Portal:</strong>{' '}
            <a
              href="https://www.eprocure.gov.bd"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#155EEF] underline"
            >
              https://www.eprocure.gov.bd
            </a>
          </p>
          <p>
            🏢 <strong>Authority:</strong> Bangladesh Public Procurement Authority (BPPA) / CPTU,
            IMED, Ministry of Planning
          </p>
        </div>
      )}
    </footer>
  );
};
