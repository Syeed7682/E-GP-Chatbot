import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquareText,
  BookOpen,
  Globe,
  Cpu,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  HelpCircle,
  Trash2,
  ChevronDown,
  CheckCircle2,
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
  onOpenGuide: () => void;
  onOpenHelp: () => void;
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
  onOpenGuide,
  onOpenHelp,
  onNewChat,
  onClearConversation,
  useAltModel,
  onToggleAltModel,
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isTextOpen, setIsTextOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (textRef.current && !textRef.current.contains(event.target as Node)) {
        setIsTextOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
        setIsTextOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const textSizeOptions: { key: TextSizeOption; label: string; desc: string }[] = [
    { key: 'sm', label: 'A-', desc: language === 'en' ? 'Compact' : 'ছোট' },
    { key: 'md', label: 'A', desc: language === 'en' ? 'Default' : 'স্বাভাবিক' },
    { key: 'lg', label: 'A+', desc: language === 'en' ? 'Large' : 'বড়' },
  ];

  return (
    <header className="egp-header-bg relative z-40 w-full shrink-0 text-white shadow-[0_3px_16px_rgba(9,27,58,0.28)] select-none">
      <div className="flex h-[68px] w-full items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
        {/* Left: Seal | Title + CPTU Verified + Subtitle */}
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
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
            onClick={() => {
              setActiveTab('chat');
              onNewChat();
            }}
            className="flex min-w-0 items-center gap-3.5 text-left transition-opacity hover:opacity-95 sm:gap-4"
            title="Start a new consultation"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 shadow-sm ring-1 ring-white/40 sm:h-12 sm:w-12">
              <img
                src="/govt-seal.png"
                alt="Government of Bangladesh seal"
                className="h-full w-full rounded-full object-contain"
              />
            </div>

            <span className="hidden h-9 w-px shrink-0 bg-white/30 sm:block" aria-hidden="true" />

            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <h1 className="truncate text-[15px] font-bold tracking-tight text-white sm:text-[18px]">
                  {language === 'en' ? 'E-GP Manual Assistant' : 'ই-জিপি ম্যানুয়াল সহায়িকা'}
                </h1>
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-[#15803D] px-3 py-1 text-[11px] font-semibold leading-none text-white shadow-xs ring-1 ring-emerald-300/35 sm:inline-flex">
                  <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#15803D]">
                    <CheckCircle2 className="h-3 w-3 stroke-[3]" />
                  </span>
                  <span>{language === 'en' ? 'CPTU Verified' : 'সিপটিইউ যাচাইকৃত'}</span>
                </span>
              </div>

            </div>
          </button>
        </div>

        {/* Right: Pill Controls matching institutional reference */}
        <nav className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          {/* Online Index Status Pill */}
          <div
            className={`hidden h-9 items-center gap-2 rounded-full border px-3.5 text-[12px] font-semibold lg:inline-flex ${syncState.is_online
              ? 'border-emerald-400/50 bg-[#0A3A2E]/70 text-emerald-50'
              : 'border-amber-400/50 bg-amber-950/60 text-amber-200'
              }`}
            title={
              syncState.is_online
                ? 'Connected to e-GP manual index'
                : 'Offline mode active'
            }
          >
            <span
              className={`h-2.5 w-2.5 rounded-full ${syncState.is_online ? 'bg-[#22C55E] shadow-[0_0_8px_rgba(34,197,94,0.85)]' : 'bg-amber-400'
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
          </div>

          {/* Language Selector Pill */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3 text-[12px] font-medium text-white transition-colors hover:bg-white/15 sm:px-3.5"
            aria-label="Toggle language between English and Bangla"
            title="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-blue-200" />
            <span className={language === 'en' ? 'font-semibold text-white' : 'text-blue-200/75'}>
              EN
            </span>
            <span className="text-white/40">/</span>
            <span className={language === 'bn' ? 'font-semibold text-white' : 'text-blue-200/75'}>
              বাংলা
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-blue-200/80" />
          </button>

          {/* Text Size Pill Popover */}
          <div className="relative hidden xl:block" ref={textRef}>
            <button
              type="button"
              onClick={() => setIsTextOpen((prev) => !prev)}
              aria-expanded={isTextOpen}
              aria-label="Text size control"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/20 bg-white/8 px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-white/15"
            >
              <span className="font-bold tracking-tight">AA</span>
              <span>{language === 'en' ? 'Text' : 'লেখা'}</span>
            </button>

            {isTextOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl border border-[#DCE6F3] bg-white p-1.5 text-[#0B214A] shadow-[0_14px_38px_-10px_rgba(9,27,58,0.28)]">
                {textSizeOptions.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      onChangeTextSize(opt.key);
                      setIsTextOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${textSize === opt.key
                      ? 'bg-[#EEF4FF] font-semibold text-[#155EEF]'
                      : 'text-[#334155] hover:bg-[#F3F7FD]'
                      }`}
                  >
                    <span>{opt.desc}</span>
                    <span className="font-bold">{opt.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <span className="hidden h-6 w-px bg-white/18 sm:block" aria-hidden="true" />

          {/* Consultation Chat Primary Pill */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('chat');
              onNewChat();
            }}
            className={`hidden h-9 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold shadow-sm transition-colors sm:inline-flex ${activeTab === 'chat'
              ? 'bg-[#155EEF] text-white hover:bg-[#1049C5]'
              : 'border border-white/20 bg-white/10 text-white hover:bg-white/15'
              }`}
          >
            <MessageSquareText className="h-4 w-4" />
            <span>{language === 'en' ? 'Consultation Chat' : 'পরামর্শ চ্যাট'}</span>
          </button>

          {/* User Profile Avatar Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className="inline-flex h-9 items-center gap-1 rounded-full pr-1 transition-opacity hover:opacity-90"
              aria-expanded={isProfileOpen}
              aria-haspopup="menu"
              aria-label="User profile menu"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCE9FF] text-[12px] font-bold text-[#0B214A] ring-2 ring-white/30">
                EU
              </span>
              <ChevronDown
                className={`h-3.5 w-3.5 text-blue-100 transition-transform ${isProfileOpen ? 'rotate-180' : ''
                  }`}
              />
            </button>

            {isProfileOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-[#DCE6F3] bg-white py-1.5 text-slate-800 shadow-[0_14px_38px_-10px_rgba(9,27,58,0.28)]"
              >
                <div className="border-b border-slate-100 px-3.5 py-2.5">
                  <p className="text-xs font-bold text-[#0B214A]">
                    {language === 'en' ? 'e-GP Manual User' : 'ই-জিপি ম্যানুয়াল ব্যবহারকারী'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {language === 'en' ? 'Registration Manual Reference' : 'নিবন্ধন ম্যানুয়াল রেফারেন্স'}
                  </p>
                </div>

                {/* Compact Text Size inside menu for smaller screens */}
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
                        className={`flex-1 rounded-md py-1 text-[11px] font-semibold transition-colors ${textSize === opt.key
                          ? 'bg-white text-[#155EEF] shadow-xs'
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
                    className="flex w-full items-center justify-between px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EEF4FF] hover:text-[#155EEF]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Cpu className="h-3.5 w-3.5 text-slate-400" />
                      {language === 'en' ? 'Answer Engine' : 'উত্তর ইঞ্জিন'}
                    </span>
                    <span className="rounded bg-[#EEF4FF] px-1.5 py-0.5 text-[10px] font-semibold text-[#155EEF]">
                      {useAltModel ? 'E2 Vision' : 'E1 Text'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onToggleSidebarCollapse();
                      setIsProfileOpen(false);
                    }}
                    className="hidden w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EEF4FF] hover:text-[#155EEF] md:flex"
                  >
                    {isSidebarCollapsed ? (
                      <PanelLeftOpen className="h-3.5 w-3.5 text-slate-400" />
                    ) : (
                      <PanelLeftClose className="h-3.5 w-3.5 text-slate-400" />
                    )}
                    <span>
                      {isSidebarCollapsed
                        ? language === 'en'
                          ? 'Expand Sidebar'
                          : 'সাইডবার খুলুন'
                        : language === 'en'
                          ? 'Collapse Sidebar'
                          : 'সাইডবার ছোট করুন'}
                    </span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenGuide();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EEF4FF] hover:text-[#155EEF]"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                    <span>{language === 'en' ? 'User Guide' : 'ব্যবহার নির্দেশিকা'}</span>
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onOpenHelp();
                      setIsProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs text-slate-700 transition-colors hover:bg-[#EEF4FF] hover:text-[#155EEF]"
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
                    <span>
                      {language === 'en' ? 'Clear Conversation History' : 'চ্যাট ইতিহাস মুছুন'}
                    </span>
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
