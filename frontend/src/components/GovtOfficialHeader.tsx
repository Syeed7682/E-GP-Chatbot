import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  BookOpen,
  Globe,
  Cpu,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
  Settings,
  HelpCircle,
  Trash2,
  ChevronDown,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { SyncState } from '../types/egp';

export type TextSizeOption = 'sm' | 'md' | 'lg';

interface GovtOfficialHeaderProps {
  syncState: SyncState;
  onOpenMobileMenu: () => void;
  isSidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  activeTab: 'chat' | 'guide';
  setActiveTab: (tab: 'chat' | 'guide') => void;
  language: 'en' | 'bn';
  onToggleLanguage: () => void;
  textSize: TextSizeOption;
  onChangeTextSize: (size: TextSizeOption) => void;
  onOpenSyncModal: () => void;
  onOpenGuide: () => void;
  onNewChat: () => void;
  onClearConversation: () => void;
  useAltModel: boolean;
  onToggleAltModel: () => void;
}

export const GovtOfficialHeader: React.FC<GovtOfficialHeaderProps> = ({
  syncState,
  onOpenMobileMenu,
  isSidebarCollapsed,
  onToggleSidebarCollapse,
  activeTab,
  setActiveTab,
  language,
  onToggleLanguage,
  textSize,
  onChangeTextSize,
  onOpenSyncModal,
  onOpenGuide,
  onNewChat,
  onClearConversation,
  useAltModel,
  onToggleAltModel,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const textSizeOptions: { key: TextSizeOption; label: string; title: string }[] = [
    { key: 'sm', label: 'A-', title: language === 'en' ? 'Smaller text' : 'ছোট লেখা' },
    { key: 'md', label: 'A', title: language === 'en' ? 'Default text size' : 'স্বাভাবিক লেখা' },
    { key: 'lg', label: 'A+', title: language === 'en' ? 'Larger text' : 'বড় লেখা' },
  ];

  return (
    <header className="relative z-40 w-full shrink-0 border-b border-white/10 bg-[#0F2942] text-white shadow-[0_2px_14px_rgba(11,31,58,0.22)] select-none">
      {/* Subtle Bangladesh green top accent line */}
      <div className="h-[3px] w-full bg-[#006A4E]" />

      <div className="flex h-16 w-full items-center justify-between gap-2 px-3 sm:px-4 lg:px-5">
        {/* Left: Sidebar toggle + Seal + Title/Badge/Subtitle */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Open sidebar menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleSidebarCollapse}
            className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-300 transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
            aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            ) : (
              <PanelLeftClose className="h-[18px] w-[18px]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('chat');
              onNewChat();
            }}
            className="flex min-w-0 items-center gap-2.5 text-left transition-opacity hover:opacity-95"
            title="Start a new consultation"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-2 ring-[#006A4E]/60 sm:h-10 sm:w-10">
              <img
                src="/govt-seal.png"
                alt="Government of Bangladesh seal"
                className="h-full w-full rounded-full object-contain"
              />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-bold tracking-tight text-white sm:text-[15.5px]">
                  {language === 'en' ? 'e-GP Official Manual Assistant' : 'ই-জিপি অফিসিয়াল ম্যানুয়াল সহায়িকা'}
                </h1>
                <span className="hidden shrink-0 items-center gap-1 rounded-full border border-emerald-400/35 bg-[#006A4E]/75 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-emerald-50 sm:inline-flex">
                  <ShieldCheck className="h-3 w-3 text-emerald-300" />
                  {language === 'en' ? 'CPTU Verified' : 'সিপটিইউ যাচাইকৃত'}
                </span>
              </div>
              <p className="hidden truncate text-[11.5px] text-blue-100/75 sm:block">
                {language === 'en'
                  ? 'e-GP New User Registration Manual (27 pages) • BPPA / CPTU'
                  : 'ই-জিপি নতুন ব্যবহারকারী নিবন্ধন ম্যানুয়াল (২৭ পৃষ্ঠা) • বিপিপিএ / সিপটিইউ'}
              </p>
            </div>
          </button>
        </div>

        {/* Right: Status, Language, Text Size, Consultation Chat, Profile Menu */}
        <nav className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* Online / Offline Index Status */}
          <button
            type="button"
            onClick={onOpenSyncModal}
            className={`hidden h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-medium transition-colors lg:inline-flex ${
              syncState.is_online
                ? 'border-emerald-400/30 bg-[#006A4E]/45 text-emerald-100 hover:bg-[#006A4E]/65'
                : 'border-amber-400/40 bg-amber-950/60 text-amber-200 hover:bg-amber-900/60'
            }`}
            title={
              syncState.is_online
                ? 'Online Index active — click to inspect sync status'
                : 'Offline Cache active — click to inspect sync status'
            }
          >
            <span
              className={`h-2 w-2 rounded-full ${
                syncState.is_online ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span>
              {syncState.is_online
                ? language === 'en'
                  ? 'Online Index'
                  : 'অনলাইন সূচি'
                : language === 'en'
                  ? 'Offline Cache'
                  : 'অফলাইন ক্যাশ'}
            </span>
          </button>

          {/* Text Size Control */}
          <div
            className="hidden items-center rounded-lg border border-white/15 bg-white/5 p-0.5 xl:flex"
            role="group"
            aria-label="Text size control"
          >
            {textSizeOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => onChangeTextSize(opt.key)}
                title={opt.title}
                aria-pressed={textSize === opt.key}
                className={`h-7 rounded-md px-2 text-[11px] font-semibold transition-colors ${
                  textSize === opt.key
                    ? 'bg-white text-[#0F2942] shadow-xs'
                    : 'text-blue-100/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Language Selector */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/8 px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-white/15"
            aria-label="Toggle language between English and Bangla"
            title="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-blue-200" />
            <span className={language === 'en' ? 'text-white' : 'text-blue-200/70'}>EN</span>
            <span className="text-white/35">/</span>
            <span className={language === 'bn' ? 'text-white' : 'text-blue-200/70'}>বাং</span>
          </button>

          {/* Consultation Chat Primary Button */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('chat');
              onNewChat();
            }}
            className={`hidden h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors sm:inline-flex ${
              activeTab === 'chat'
                ? 'bg-[#1D4ED8] text-white shadow-xs hover:bg-[#1E40AF]'
                : 'border border-white/15 bg-white/8 text-blue-100 hover:bg-white/15 hover:text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>{language === 'en' ? 'Consultation Chat' : 'পরামর্শ চ্যাট'}</span>
          </button>

          {/* User Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-2 text-xs font-medium text-white transition-colors hover:bg-white/15"
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              aria-label="User profile menu"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1D4ED8] text-white">
                <UserRound className="h-3.5 w-3.5" />
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-blue-200 transition-transform ${
                  isProfileOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-xl border border-[#DBE4F0] bg-white py-1.5 text-slate-800 shadow-[0_14px_38px_-10px_rgba(15,41,66,0.28)]"
              >
                <div className="border-b border-slate-100 px-3.5 py-2.5">
                  <p className="text-xs font-bold text-[#0F2942]">
                    {language === 'en' ? 'e-GP Manual User' : 'ই-জিপি ম্যানুয়াল ব্যবহারকারী'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {language === 'en' ? 'Procuring Entity & Tenderer Access' : 'ক্রয়কারী ও দরপত্রদাতা সহায়তা'}
                  </p>
                </div>

                {/* Mobile/Compact Text Size inside menu */}
                <div className="border-b border-slate-100 px-3.5 py-2 xl:hidden">
                  <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">
                    {language === 'en' ? 'Text Size' : 'লেখার আকার'}
                  </p>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                    {textSizeOptions.map((opt) => (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => onChangeTextSize(opt.key)}
                        className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${
                          textSize === opt.key
                            ? 'bg-white text-[#1D4ED8] shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleAltModel();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center justify-between px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Cpu className="h-3.5 w-3.5 text-slate-400" />
                      {language === 'en' ? 'Answer Engine' : 'উত্তর ইঞ্জিন'}
                    </span>
                    <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8]">
                      {useAltModel ? 'E2 Vision' : 'E1 Text'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenSyncModal();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-slate-400" />
                    <span>
                      {language === 'en' ? 'Index & Sync Status' : 'সূচি ও সিঙ্ক অবস্থা'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenGuide();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                    <span>{language === 'en' ? 'User Guide' : 'ব্যবহার নির্দেশিকা'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenSyncModal();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-400" />
                    <span>{language === 'en' ? 'Settings' : 'সেটিংস'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenGuide();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
                    <span>{language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setIsProfileOpen(false);
                      onClearConversation();
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-red-600 transition-colors hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{language === 'en' ? 'Clear Conversation History' : 'চ্যাট ইতিহাস মুছুন'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};
