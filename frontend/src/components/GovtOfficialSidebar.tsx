import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  Download,
  Clock3,
  X,
  Search,
  Settings,
  UserRound,
  HelpCircle,
  MessageSquare,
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
  onOpenSyncModal: () => void;
  onOpenGuide: () => void;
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
  onOpenSyncModal,
  onOpenGuide,
}) => {
  const [search, setSearch] = useState('');

  const historyItems = history
    .filter((m) => m.sender === 'user' && m.text.trim())
    .slice()
    .reverse()
    .slice(0, 30);

  const visibleHistory = historyItems.filter((m) =>
    m.text.toLowerCase().includes(search.toLowerCase())
  );

  const formatDate = (timestamp: number) =>
    new Intl.DateTimeFormat(language === 'bn' ? 'bn-BD' : 'en-BD', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(timestamp);

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-[#0B1F3A]/45 backdrop-blur-[2px] md:hidden"
          onClick={onCloseMobile}
          aria-label="Close sidebar menu backdrop"
        />
      )}

      <aside
        aria-label="Consultations and tools"
        className={`egp-sidebar-panel fixed inset-y-0 left-0 z-50 flex flex-col border-r border-[#DBE4F0] bg-white transition-all duration-200 ease-out md:static md:translate-x-0 md:shadow-none ${
          isMobileOpen ? 'w-[min(19rem,86vw)] translate-x-0 shadow-2xl' : 'w-[min(19rem,86vw)] -translate-x-full'
        } ${isCollapsed ? 'md:w-[68px]' : 'md:w-[276px] lg:w-[290px]'}`}
      >
        {/* Mobile Drawer Header */}
        <div className="flex h-14 items-center justify-between border-b border-slate-100 px-4 md:hidden">
          <div className="flex items-center gap-2">
            <img
              src="/govt-seal.png"
              alt="Government seal"
              className="h-7 w-7 rounded-full object-contain"
            />
            <span className="text-sm font-bold text-[#0F2942]">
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

        {/* New Consultation CTA */}
        <div className={`p-3 ${isCollapsed ? 'md:px-2.5' : ''}`}>
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            title={language === 'en' ? 'New Consultation' : 'নতুন পরামর্শ'}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#1E40AF] ${
              isCollapsed ? 'md:px-0' : 'px-3.5'
            }`}
          >
            <Plus className="h-4 w-4 shrink-0" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'New Consultation' : 'নতুন পরামর্শ'}
            </span>
          </button>
        </div>

        {/* Expanded Content: Search + Recent Conversations */}
        <div
          className={`flex min-h-0 flex-1 flex-col gap-3 px-3 pb-3 ${
            isCollapsed ? 'md:hidden' : ''
          }`}
        >
          {/* Search Input */}
          <label className="flex items-center gap-2 rounded-xl border border-[#DBE4F0] bg-[#F4F8FC] px-3 py-2 text-slate-400 transition-colors focus-within:border-[#1D4ED8] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1D4ED8]/15">
            <Search className="h-3.5 w-3.5 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                language === 'en' ? 'Search conversations...' : 'আলোচনা খুঁজুন...'
              }
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </label>

          {/* Recent Conversations Header */}
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <Clock3 className="h-3.5 w-3.5 text-[#006A4E]" />
              <span>
                {language === 'en' ? 'Recent Conversations' : 'সাম্প্রতিক আলোচনা'}
              </span>
            </div>
            {historyItems.length > 0 && (
              <span className="rounded-full bg-[#EFF6FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
                {historyItems.length}
              </span>
            )}
          </div>

          {/* Scrollable History List */}
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
            {visibleHistory.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DBE4F0] bg-[#F8FBFF] px-3 py-5 text-center">
                <MessageSquare className="mx-auto mb-1.5 h-5 w-5 text-slate-300" />
                <p className="text-xs font-medium text-slate-500">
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
                      ? 'Ask a question to get started'
                      : 'শুরু করতে একটি প্রশ্ন করুন'}
                  </p>
                )}
              </div>
            ) : (
              visibleHistory.map((m) => (
                <div
                  key={m.id}
                  className="group flex items-start gap-1.5 rounded-xl border border-transparent px-2.5 py-2 transition-colors hover:border-[#DBE4F0] hover:bg-[#F4F8FC]"
                >
                  <button
                    type="button"
                    className="min-w-0 flex-1 text-left"
                    onClick={() => {
                      onSelectHistoryItem(m);
                      onCloseMobile();
                    }}
                    title={m.text}
                  >
                    <p className="truncate text-[12.5px] font-medium text-slate-700 group-hover:text-[#0F2942]">
                      {m.text}
                    </p>
                    <time
                      className="mt-0.5 block text-[10.5px] text-slate-400"
                      dateTime={new Date(m.timestamp).toISOString()}
                    >
                      {formatDate(m.timestamp)}
                    </time>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteHistoryItem(m.id)}
                    className="mt-0.5 rounded-md p-1 text-slate-400 opacity-70 transition-all hover:bg-red-50 hover:text-red-600 md:opacity-0 md:group-hover:opacity-100 md:focus:opacity-100"
                    aria-label={`Delete conversation: ${m.text}`}
                    title={language === 'en' ? 'Delete conversation' : 'আলোচনা মুছুন'}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>

          {historyItems.length > 0 && (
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

        {/* Collapsed Spacer (desktop icon rail) */}
        {isCollapsed && <div className="hidden flex-1 md:block" />}

        {/* Bottom Utility Section */}
        <div
          className={`space-y-1.5 border-t border-[#DBE4F0] bg-[#F8FBFF] p-3 ${
            isCollapsed ? 'md:px-2.5' : ''
          }`}
        >
          {/* Download Full Manual */}
          <a
            href={`${API_BASE}/api/manual/download`}
            download
            title={language === 'en' ? 'Download Full Manual' : 'সম্পূর্ণ ম্যানুয়াল ডাউনলোড'}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border border-[#006A4E]/25 bg-white py-2 text-xs font-semibold text-[#006A4E] transition-colors hover:border-[#006A4E]/45 hover:bg-[#ECFDF5] ${
              isCollapsed ? 'md:px-0' : 'px-3'
            }`}
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'Download Full Manual' : 'ম্যানুয়াল ডাউনলোড'}
            </span>
          </a>

          {/* Settings */}
          <button
            type="button"
            onClick={() => {
              onOpenSyncModal();
              onCloseMobile();
            }}
            title={language === 'en' ? 'Settings' : 'সেটিংস'}
            className={`flex w-full items-center gap-2.5 rounded-lg py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-[#1D4ED8] ${
              isCollapsed ? 'md:justify-center md:px-0' : 'px-2.5'
            }`}
          >
            <Settings className="h-4 w-4 shrink-0 text-slate-400" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'Settings' : 'সেটিংস'}
            </span>
          </button>

          {/* Help & Support */}
          <button
            type="button"
            onClick={() => {
              onOpenGuide();
              onCloseMobile();
            }}
            title={language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}
            className={`flex w-full items-center gap-2.5 rounded-lg py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-white hover:text-[#1D4ED8] ${
              isCollapsed ? 'md:justify-center md:px-0' : 'px-2.5'
            }`}
          >
            <HelpCircle className="h-4 w-4 shrink-0 text-slate-400" />
            <span className={isCollapsed ? 'md:hidden' : ''}>
              {language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}
            </span>
          </button>

          {/* User Row */}
          <div
            title={language === 'en' ? 'e-GP Manual User' : 'ই-জিপি ম্যানুয়াল ব্যবহারকারী'}
            className={`mt-1 flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white py-2 ${
              isCollapsed ? 'md:justify-center md:px-0' : 'px-2.5'
            }`}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-[#1D4ED8]">
              <UserRound className="h-3.5 w-3.5" />
            </span>
            <div className={`min-w-0 ${isCollapsed ? 'md:hidden' : ''}`}>
              <p className="truncate text-xs font-semibold text-[#0F2942]">
                {language === 'en' ? 'e-GP Manual User' : 'ই-জিপি ম্যানুয়াল ব্যবহারকারী'}
              </p>
              <p className="truncate text-[10.5px] text-slate-400">
                {language === 'en' ? 'Official Reference Portal' : 'সরকারি রেফারেন্স পোর্টাল'}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
