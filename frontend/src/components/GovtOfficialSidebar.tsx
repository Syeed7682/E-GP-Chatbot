import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Clock3,
  X,
  Search,
  HelpCircle,
  MessageSquareText,
  MoreVertical,
  ArrowRight,
} from 'lucide-react';
import { ChatMessage, SyncState } from '../types/egp';
import { API_BASE } from '../services/api';

interface GovtOfficialSidebarProps {
  syncState: SyncState;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  isCollapsed: boolean;
  history: ChatMessage[];
  onDeleteHistoryItem: (id: string) => void;
  onSelectHistoryItem: (message: ChatMessage) => void;
  onNewChat: () => void;
  onClearConversation: () => void;
  language: 'en' | 'bn';
  onOpenHelp: () => void;
}

export const GovtOfficialSidebar: React.FC<GovtOfficialSidebarProps> = ({
  isMobileOpen,
  onCloseMobile,
  isCollapsed,
  history,
  onDeleteHistoryItem,
  onSelectHistoryItem,
  onNewChat,
  onClearConversation,
  language,
  onOpenHelp,
}) => {
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const allHistoryItems = history
    .filter((m) => m.sender === 'user' && m.text.trim())
    .slice()
    .reverse();

  const filteredHistory = allHistoryItems.filter((m) =>
    m.text.toLowerCase().includes(search.toLowerCase())
  );

  const visibleHistory = showAll || search.trim() ? filteredHistory : filteredHistory.slice(0, 5);

  const formatDate = (timestamp: number) => {
    const d = new Date(timestamp);
    const datePart = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(d);
    const timePart = new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(d);
    return `${datePart} • ${timePart}`;
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-[#091B3A]/45 backdrop-blur-[2px] md:hidden"
          onClick={onCloseMobile}
          aria-label="Close sidebar menu backdrop"
        />
      )}

      <aside
        aria-label="Consultations and tools"
        className={`egp-sidebar-panel fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#DCE6F3] transition-all duration-200 ease-out md:static md:translate-x-0 md:shadow-none ${
          isMobileOpen
            ? 'w-[min(18.5rem,86vw)] translate-x-0 shadow-2xl'
            : 'w-[min(18.5rem,86vw)] -translate-x-full'
        } ${isCollapsed ? 'md:w-[70px]' : 'md:w-[278px] lg:w-[292px]'}`}
      >
        {/* Mobile Drawer Header */}
        <div className="flex h-14 items-center justify-between border-b border-[#DCE6F3] bg-white px-4 md:hidden">
          <div className="flex items-center gap-2">
            <img
              src="/govt-seal.png"
              alt="Government seal"
              className="h-7 w-7 rounded-full object-contain"
            />
            <span className="text-sm font-bold text-[#0B214A]">
              {language === 'en' ? 'e-GP Assistant' : 'ই-জিপি সহায়িকা'}
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close sidebar menu"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* New Consultation Button */}
        <div className={`px-3.5 pt-4 pb-3 ${isCollapsed ? 'md:px-2.5' : ''}`}>
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            title={language === 'en' ? 'New Consultation' : 'নতুন পরামর্শ'}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#155EEF] py-3 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-6px_rgba(21,94,239,0.65)] transition-colors hover:bg-[#1049C5] ${
              isCollapsed ? 'md:px-0' : 'px-4'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0 stroke-[2.5]" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'New Consultation' : 'নতুন পরামর্শ'}
            </span>
          </button>
        </div>

        {/* Expanded Content */}
        <div
          ref={menuContainerRef}
          className={`flex min-h-0 flex-1 flex-col gap-3 px-3.5 pb-3 ${
            isCollapsed ? 'md:hidden' : ''
          }`}
        >
          {/* Recent Conversations Header + View All */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-[#0B214A]">
              <Clock3 className="h-4 w-4 text-[#0B214A]" />
              <span>{language === 'en' ? 'Recent Conversations' : 'সাম্প্রতিক আলোচনা'}</span>
            </div>
            {filteredHistory.length > 0 && (
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#155EEF] transition-colors hover:text-[#0B214A]"
              >
                <span>
                  {showAll
                    ? language === 'en'
                      ? 'Show Less'
                      : 'কম দেখুন'
                    : language === 'en'
                      ? 'View All'
                      : 'সব দেখুন'}
                </span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>

          {/* Search Input */}
          <label className="flex items-center gap-2 rounded-xl border border-[#DCE6F3] bg-white px-3 py-2.5 text-slate-400 shadow-[0_1px_2px_rgba(11,33,74,0.03)] transition-colors focus-within:border-[#155EEF] focus-within:ring-2 focus-within:ring-[#155EEF]/15">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={language === 'en' ? 'Search conversations...' : 'আলোচনা খুঁজুন...'}
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#0B214A] outline-none placeholder:text-slate-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </label>

          {/* Conversation Cards List */}
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto pr-0.5">
            {visibleHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#CBD8EA] bg-white/75 px-3 py-6 text-center">
                <MessageSquareText className="mx-auto mb-1.5 h-5 w-5 text-slate-300" />
                <p className="text-xs font-medium text-[#475569]">
                  {search
                    ? language === 'en'
                      ? 'No matching conversations'
                      : 'কোনো আলোচনা পাওয়া যায়নি'
                    : language === 'en'
                      ? 'No conversations yet'
                      : 'এখনো কোনো আলোচনা নেই'}
                </p>
                {!search && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {language === 'en'
                      ? 'Ask a question to start a consultation'
                      : 'পরামর্শ শুরু করতে একটি প্রশ্ন করুন'}
                  </p>
                )}
              </div>
            ) : (
              visibleHistory.map((m) => (
                <div
                  key={m.id}
                  className="group relative flex items-center gap-2.5 rounded-xl border border-[#E2EBF6] bg-white p-2.5 shadow-[0_2px_6px_-2px_rgba(11,33,74,0.06)] transition-all hover:border-[#155EEF]/35 hover:shadow-[0_4px_12px_-4px_rgba(21,94,239,0.16)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectHistoryItem(m);
                      onCloseMobile();
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    title={m.text}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                      <MessageSquareText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[12.5px] font-semibold text-[#0B214A]">
                        {m.text}
                      </p>
                      <time
                        className="mt-0.5 block truncate text-[10.5px] text-[#64748B]"
                        dateTime={new Date(m.timestamp).toISOString()}
                      >
                        {formatDate(m.timestamp)}
                      </time>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpenMenuId((prev) => (prev === m.id ? null : m.id));
                    }}
                    aria-label={`Options for: ${m.text}`}
                    aria-expanded={openMenuId === m.id}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#0B214A]/65 transition-colors hover:bg-[#F3F7FD] hover:text-[#0B214A]"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>

                  {openMenuId === m.id && (
                    <div className="absolute right-2 top-11 z-20 w-36 overflow-hidden rounded-xl border border-[#DCE6F3] bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenMenuId(null);
                          onDeleteHistoryItem(m.id);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-1.5 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>{language === 'en' ? 'Delete' : 'মুছুন'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}

            {/* Download Full Manual CTA inside main scroll stack matching reference */}
            <div className="pt-2">
              <a
                href={`${API_BASE}/api/manual/download`}
                download
                title={language === 'en' ? 'Download Full Manual' : 'সম্পূর্ণ ম্যানুয়াল ডাউনলোড'}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#BFE6CE] bg-[#EBF8F0] px-3 py-2.5 text-[12.5px] font-semibold text-[#15803D] shadow-2xs transition-colors hover:bg-[#DCFCE7]"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span>
                  {language === 'en' ? 'Download Full Manual' : 'ম্যানুয়াল ডাউনলোড'}
                </span>
              </a>
            </div>
          </div>

          {showAll && allHistoryItems.length > 0 && (
            <button
              type="button"
              onClick={onClearConversation}
              className="flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-[11px] font-medium text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-3 w-3" />
              <span>{language === 'en' ? 'Clear all history' : 'সকল ইতিহাস মুছুন'}</span>
            </button>
          )}
        </div>

        {/* Collapsed Spacer (desktop rail) */}
        {isCollapsed && (
          <div className="hidden flex-1 flex-col items-center gap-2 px-2 pt-2 md:flex">
            <a
              href={`${API_BASE}/api/manual/download`}
              download
              title={language === 'en' ? 'Download Full Manual' : 'সম্পূর্ণ ম্যানুয়াল ডাউনলোড'}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#BFE6CE] bg-[#EBF8F0] text-[#15803D] transition-colors hover:bg-[#DCFCE7]"
            >
              <Download className="h-4 w-4" />
            </a>
          </div>
        )}

        {/* Bottom Utility Link */}
        <div
          className={`border-t border-[#DCE6F3]/80 px-3.5 pb-4 pt-3 ${
            isCollapsed ? 'md:px-2.5' : ''
          }`}
        >
          <button
            type="button"
            onClick={() => {
              onOpenHelp();
              onCloseMobile();
            }}
            title={language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}
            className={`flex w-full items-center gap-2.5 rounded-lg py-2 text-[12.5px] font-medium text-[#0B214A] transition-colors hover:bg-white/80 hover:text-[#155EEF] ${
              isCollapsed ? 'md:justify-center md:px-0' : 'px-2'
            }`}
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-[#0B214A]/80" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};
