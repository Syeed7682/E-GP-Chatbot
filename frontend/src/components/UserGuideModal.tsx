import React from 'react';
import { X, BookOpen, ArrowRight } from 'lucide-react';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectQuery: (q: string) => void;
  language: 'en' | 'bn';
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  onSelectQuery,
  language,
}) => {
  if (!isOpen) return null;

  const guideSections = [
    {
      title: language === 'en' ? '1. Registration Flow & Documents' : '১. নিবন্ধন প্রক্রিয়া ও প্রয়োজনীয় নথি',
      page: language === 'en' ? 'Pages 2–4' : 'পৃষ্ঠা ২–৪',
      desc:
        language === 'en'
          ? 'Important notes for Tenderers, Consultants, Government Owned Enterprises, and Media, including the registration workflow and required document checklists.'
          : 'দরপত্রদাতা, পরামর্শক, সরকারি প্রতিষ্ঠান ও মিডিয়ার জন্য গুরুত্বপূর্ণ নির্দেশনা, নিবন্ধন ধাপ এবং প্রয়োজনীয় নথিপত্রের তালিকা।',
      sampleQuery: 'What documents are required for registration on e-GP?',
    },
    {
      title: language === 'en' ? '2. Email ID, Password & User Type' : '২. ইমেইল আইডি, পাসওয়ার্ড ও নিবন্ধনের ধরন',
      page: language === 'en' ? 'Pages 5–8' : 'পৃষ্ঠা ৫–৮',
      desc:
        language === 'en'
          ? 'Creating a unique email login ID, setting password and hint question, selecting registration type, and handling the automatic confirmation email.'
          : 'ইউনিক ইমেইল লগইন আইডি তৈরি, পাসওয়ার্ড ও হিন্ট প্রশ্ন সেট করা, নিবন্ধনের ধরন নির্বাচন এবং স্বয়ংক্রিয় নিশ্চিতকরণ ইমেইল।',
      sampleQuery: 'How do I register as a tenderer on e-GP?',
    },
    {
      title: language === 'en' ? '3. Company Details & Legal Status' : '৩. কোম্পানির বিবরণ ও আইনি অবস্থা',
      page: language === 'en' ? 'Pages 10–11' : 'পৃষ্ঠা ১০–১১',
      desc:
        language === 'en'
          ? 'Entering Company Registration No., company name, Bangla name, legal status (Proprietor, Partnership, Limited, etc.), and beneficial ownership details.'
          : 'কোম্পানি নিবন্ধন নম্বর, নাম, বাংলা নাম, আইনি অবস্থা এবং বেনিফিশিয়াল ওনারশিপ তথ্য পূরণের নিয়ম।',
      sampleQuery: 'What company details are required during registration?',
    },
    {
      title: language === 'en' ? '4. NID Verification & WOE / BIN' : '৪. এনআইডি যাচাই, WOE ও BIN তথ্য',
      page: language === 'en' ? 'Pages 12–15' : 'পৃষ্ঠা ১২–১৫',
      desc:
        language === 'en'
          ? 'National ID verification for Proprietors via the NID server, Women Owned Enterprise (WOE) eligibility criteria, and entering a unique BIN.'
          : 'প্রোপ্রাইটরের এনআইডি যাচাইকরণ, নারী-মালিকানাধীন প্রতিষ্ঠান (WOE) যোগ্যতা এবং ইউনিক BIN নম্বর এন্ট্রি।',
      sampleQuery: 'What is a Women Owned Enterprise and how to apply?',
    },
    {
      title: language === 'en' ? '5. Registered & Corporate Address' : '৫. নিবন্ধিত ও কর্পোরেট ঠিকানা',
      page: language === 'en' ? 'Pages 16–17' : 'পৃষ্ঠা ১৬–১৭',
      desc:
        language === 'en'
          ? 'Completing Registered Office Address fields and using the checkbox to mirror or specify a separate Corporate Office Address.'
          : 'নিবন্ধিত অফিসের ঠিকানা পূরণ এবং কর্পোরেট অফিসের ঠিকানা একই বা ভিন্ন হলে তা সংরক্ষণের নিয়ম।',
      sampleQuery: 'How do I enter registered and corporate office address?',
    },
    {
      title: language === 'en' ? '6. Fee Payment, Users & Submission' : '৬. ফি পরিশোধ, ব্যবহারকারী ও চূড়ান্ত জমা',
      page: language === 'en' ? 'Pages 18–27' : 'পৃষ্ঠা ১৮–২৭',
      desc:
        language === 'en'
          ? 'Online registration fee payment (Tk. 5,000 for National Tenderers), transaction confirmation, owner/user setup, document uploads, and final submission.'
          : 'অনলাইন নিবন্ধন ফি পরিশোধ, লেনদেন নিশ্চিতকরণ, ব্যবহারকারী সেটআপ, নথি আপলোড এবং চূড়ান্ত জমা দেওয়ার ধাপ।',
      sampleQuery: 'How do I pay the e-GP registration fee online?',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F46]/65 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-guide-title"
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#334155] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1F46] px-5 py-4 text-white sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#155EEF] text-white">
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h3 id="user-guide-title" className="truncate text-sm font-bold tracking-tight sm:text-[15px]">
                {language === 'en' ? 'e-GP Manual User Guide' : 'ই-জিপি ম্যানুয়াল ব্যবহার নির্দেশিকা'}
              </h3>
              <p className="truncate text-[11.5px] text-blue-100/80">
                {language === 'en'
                  ? 'e-GP New User Registration Manual (27 pages) • 143 Verified Q&A Items'
                  : 'ই-জিপি নতুন ব্যবহারকারী নিবন্ধন ম্যানুয়াল (২৭ পৃষ্ঠা) • ১৪৩টি যাচাইকৃত প্রশ্নোত্তর'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user guide"
            className="rounded-lg p-1.5 text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4 overflow-y-auto p-5 text-xs sm:p-6">
          <p className="text-[13px] leading-relaxed text-[#475569]">
            {language === 'en'
              ? 'This assistant indexes the official 27-page e-GP New User Registration Manual (new_manual.pdf) for Tenderers, Consultants, Government Owned Enterprises, and Media, alongside 143 curated ground-truth Q&A entries. Click any topic below to ask the assistant:'
              : 'এই সহায়িকায় দরপত্রদাতা, পরামর্শক, সরকারি প্রতিষ্ঠান ও মিডিয়ার জন্য অফিসিয়াল ২৭-পৃষ্ঠার ই-জিপি নতুন ব্যবহারকারী নিবন্ধন ম্যানুয়াল এবং ১৪৩টি যাচাইকৃত প্রশ্নোত্তর সংযুক্ত রয়েছে। যেকোনো বিষয়ে ক্লিক করে প্রশ্ন করুন:'}
          </p>

          <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-2">
            {guideSections.map((sec, idx) => (
              <div
                key={idx}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F3F7FD]/60 p-3.5 transition-all hover:border-[#155EEF]/50 hover:bg-[#F3F7FD]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13px] font-bold leading-snug text-[#0B1F46]">
                      {sec.title}
                    </span>
                    <span className="shrink-0 rounded-md border border-blue-200/70 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#155EEF]">
                      {sec.page}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11.5px] leading-5 text-[#475569]">
                    {sec.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onSelectQuery(sec.sampleQuery);
                    onClose();
                  }}
                  className="mt-3 flex items-center gap-1.5 text-left text-[11.5px] font-semibold text-[#155EEF] transition-colors hover:text-[#0B1F46] hover:underline"
                >
                  <span className="flex-1">
                    {language === 'en' ? `Ask: "${sec.sampleQuery}"` : `প্রশ্ন: "${sec.sampleQuery}"`}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E2E8F0] bg-[#F8FAFD] px-5 py-3 text-xs sm:px-6">
          <span className="text-[11px] text-[#64748B]">
            Source: e-GP New User Registration Manual (<code className="font-mono">new_manual.pdf</code>) • BPPA / CPTU
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#155EEF] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B1F46]"
          >
            {language === 'en' ? 'Close' : 'বন্ধ করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};
