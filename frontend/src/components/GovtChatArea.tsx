import React, { useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  X,
  AlertCircle,
  Sparkles,
  MessageCircle,
  ArrowUpRight,
  BriefcaseBusiness,
  UserPlus,
  ClipboardCheck,
  Lightbulb,
} from 'lucide-react';
import { ChatMessage } from '../types/egp';
import { OfficialAnswerCard, FormattedGovtText } from './OfficialAnswerCard';

export { FormattedGovtText };

interface GovtChatAreaProps {
  messages: ChatMessage[];
  inputQuestion: string;
  setInputQuestion: (q: string) => void;
  onSendMessage: (question: string) => void;
  isLoading: boolean;
  uploadedImage: { base64: string; name: string; mime: string } | null;
  onImageSelected: (image: { base64: string; name: string; mime: string } | null) => void;
  onOpenScreenModal: (screenId: string) => void;
  language: 'en' | 'bn';
  backendError: string | null;
  onRetry: () => void;
}

export const GovtChatArea: React.FC<GovtChatAreaProps> = ({
  messages,
  inputQuestion,
  setInputQuestion,
  onSendMessage,
  isLoading,
  uploadedImage,
  onImageSelected,
  onOpenScreenModal,
  language,
  backendError,
  onRetry,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const hasConversation = messages.length > 0;

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Auto-resize textarea up to max height
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxHeight = 180;
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? 'auto' : 'hidden';
  }, [inputQuestion]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if ((inputQuestion.trim() || uploadedImage) && !isLoading) {
        onSendMessage(inputQuestion);
      }
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((inputQuestion.trim() || uploadedImage) && !isLoading) {
      onSendMessage(inputQuestion);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, or WEBP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      onImageSelected({
        base64,
        name: file.name,
        mime: file.type,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const suggestions = [
    {
      label: language === 'en' ? 'TENDER MANAGEMENT' : 'দরপত্র ব্যবস্থাপনা',
      prompt: 'How do I create and publish a tender notice?',
      description:
        language === 'en'
          ? 'Step-by-step notice creation, schedule dates, and publication.'
          : 'দরপত্র বিজ্ঞপ্তি তৈরি ও প্রকাশের ধাপসমূহ।',
      Icon: BriefcaseBusiness,
    },
    {
      label: language === 'en' ? 'REGISTRATION HELP' : 'নিবন্ধন সহায়তা',
      prompt: 'How do I register as a tenderer on e-GP?',
      description:
        language === 'en'
          ? 'Account setup, required documents, and verification process.'
          : 'দরপত্রদাতা অ্যাকাউন্ট খোলা ও যাচাইকরণ প্রক্রিয়া।',
      Icon: UserPlus,
    },
    {
      label: language === 'en' ? 'EVALUATION GUIDANCE' : 'মূল্যায়ন নির্দেশিকা',
      prompt: 'How do I prepare a tender evaluation report?',
      description:
        language === 'en'
          ? 'TEC workflow, responsiveness criteria, and approval routing.'
          : 'টিইসি মূল্যায়ন প্রতিবেদন ও অনুমোদন প্রক্রিয়া।',
      Icon: ClipboardCheck,
    },
    {
      label: language === 'en' ? 'LEARN A CONCEPT' : 'ধারণা জানুন',
      prompt: 'What is a Women Owned Enterprise?',
      description:
        language === 'en'
          ? 'Eligibility rules and how WOE status applies in e-GP.'
          : 'নারী-মালিকানাধীন প্রতিষ্ঠানের যোগ্যতা ও নিয়মাবলী।',
      Icon: Lightbulb,
    },
  ];

  const isSendDisabled = (!inputQuestion.trim() && !uploadedImage) || isLoading;

  return (
    <main
      className={`egp-chat-area relative flex min-h-0 flex-1 flex-col overflow-hidden ${
        hasConversation ? 'egp-chat-surface--active' : 'egp-chat-surface'
      }`}
    >
      {/* Scrollable Landing or Conversation Stream */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-5 sm:px-6 sm:py-7 md:px-8">
        {!hasConversation ? (
          /* WELCOME / LANDING SCREEN */
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col items-center justify-center py-4 sm:py-6">
            <div className="w-full max-w-3xl rounded-3xl border border-white/80 bg-white/82 p-6 text-center shadow-[0_20px_60px_-28px_rgba(15,41,66,0.22)] backdrop-blur-md sm:p-10">
              <div className="mx-auto flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-md shadow-[#0F2942]/10 ring-1 ring-[#006A4E]/20 sm:h-16 sm:w-16">
                <img
                  src="/govt-seal.png"
                  alt="Government of Bangladesh seal"
                  className="h-full w-full rounded-xl object-contain"
                />
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#006A4E]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  {language === 'en'
                    ? 'Official Manual Assistant'
                    : 'অফিসিয়াল ম্যানুয়াল সহায়িকা'}
                </span>
              </div>

              <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-[34px] sm:leading-tight">
                {language === 'en'
                  ? 'How can I help you today?'
                  : 'আজ আপনাকে কীভাবে সাহায্য করতে পারি?'}
              </h2>

              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-[15px]">
                {language === 'en'
                  ? 'Ask about e-GP registration, company details, verification, or upload a portal screenshot. Answers are grounded in the official e-GP New User Registration Manual.'
                  : 'ই-জিপি নিবন্ধন, কোম্পানির বিবরণ, যাচাইকরণ বা পোর্টাল স্ক্রিনশট সম্পর্কে প্রশ্ন করুন। উত্তরসমূহ অফিসিয়াল ই-জিপি নতুন ব্যবহারকারী নিবন্ধন ম্যানুয়াল থেকে যাচাইকৃত।'}
              </p>

              {/* 4 Interactive Suggestion Cards */}
              <div className="mt-7 grid gap-3 text-left sm:grid-cols-2">
                {suggestions.map(({ label, prompt, description, Icon }) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    disabled={isLoading}
                    className="group flex flex-col justify-between rounded-2xl border border-[#DBE4F0] bg-white/95 p-4 text-left shadow-[0_2px_10px_rgba(15,41,66,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#1D4ED8]/45 hover:bg-[#EFF6FF]/65 hover:shadow-[0_10px_24px_-12px_rgba(29,78,216,0.28)] disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label={`Ask: ${prompt}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8] transition-colors group-hover:bg-[#1D4ED8] group-hover:text-white">
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          {label}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#1D4ED8]" />
                      </div>
                      <p className="mt-2.5 text-[13.5px] font-semibold leading-5 text-[#0F2942]">
                        {prompt}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{description}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-center gap-2 text-[11.5px] text-slate-500">
                <MessageCircle className="h-3.5 w-3.5 text-[#006A4E]" />
                <span>
                  {language === 'en'
                    ? 'Press Enter to send · Shift + Enter for a new line'
                    : 'পাঠাতে Enter চাপুন · নতুন লাইনের জন্য Shift + Enter'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* CONVERSATION MESSAGES STREAM */
          <div className="mx-auto w-full max-w-4xl space-y-6 pb-4">
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';

              if (isUser) {
                return (
                  <div key={msg.id} className="flex w-full min-w-0 justify-end">
                    <div className="min-w-0 max-w-[88%] rounded-2xl rounded-tr-sm bg-[#1D4ED8] px-4 py-3 text-white shadow-sm sm:max-w-[75%] sm:px-5">
                      {msg.image_url && (
                        <div className="mb-3 max-w-sm overflow-hidden rounded-xl border border-white/25 bg-black/5">
                          <img
                            src={msg.image_url}
                            alt={msg.image_name || 'Portal Screenshot'}
                            className="max-h-64 w-full object-contain"
                          />
                        </div>
                      )}
                      <p className="chat-user-text whitespace-pre-wrap break-words">{msg.text}</p>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex w-full min-w-0 justify-start">
                  <OfficialAnswerCard
                    message={msg}
                    language={language}
                    onOpenScreenModal={onOpenScreenModal}
                  />
                </div>
              );
            })}

            {/* Loading Indicator */}
            {isLoading && (
              <div className="flex w-full items-start justify-start">
                <div className="inline-flex items-center gap-3 rounded-2xl border border-[#DBE4F0] bg-white px-4 py-3 text-sm text-[#0F2942] shadow-xs">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#1D4ED8] border-t-transparent" />
                  <span className="font-medium">
                    {language === 'en'
                      ? 'Searching official manuals…'
                      : 'অফিসিয়াল ম্যানুয়াল অনুসন্ধান করা হচ্ছে…'}
                  </span>
                </div>
              </div>
            )}

            {/* Backend Error Banner */}
            {backendError && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 shadow-xs">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p>{backendError}</p>
                </div>
                <button
                  type="button"
                  onClick={onRetry}
                  className="shrink-0 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100"
                >
                  Retry Connection
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Bottom Sticky ChatGPT-Style Input Bar */}
      <div className="shrink-0 border-t border-[#DBE4F0]/80 bg-white/88 px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl sm:px-6 sm:py-4 sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto w-full max-w-4xl">
          {/* Attached Screenshot Preview Chip */}
          {uploadedImage && (
            <div className="mb-2.5 flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-[#EFF6FF] py-1.5 pl-2 pr-2.5 text-xs text-[#0F2942] shadow-xs">
                <img
                  src={uploadedImage.base64}
                  alt={uploadedImage.name}
                  className="h-7 w-7 rounded-md border border-blue-100 object-cover"
                />
                <span className="max-w-[200px] truncate font-medium sm:max-w-xs">
                  {uploadedImage.name}
                </span>
                <button
                  type="button"
                  onClick={() => onImageSelected(null)}
                  className="rounded-md p-0.5 text-slate-500 transition-colors hover:bg-white hover:text-red-600"
                  title="Remove screenshot"
                  aria-label="Remove attached screenshot"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleFormSubmit}>
            <div className="flex items-end gap-2 rounded-3xl border border-[#CBD5E1] bg-white px-2.5 py-2 shadow-[0_8px_28px_-14px_rgba(15,41,66,0.22)] transition-all focus-within:border-[#1D4ED8] focus-within:ring-4 focus-within:ring-[#1D4ED8]/12 sm:px-3">
              {/* Attachment Button */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-[#EFF6FF] hover:text-[#1D4ED8]"
                title="Attach e-GP portal screenshot"
                aria-label="Attach portal screenshot"
              >
                <Paperclip className="h-[18px] w-[18px]" />
              </button>

              {/* Auto-Resizing Textarea */}
              <textarea
                ref={textareaRef}
                rows={1}
                value={inputQuestion}
                onChange={(e) => setInputQuestion(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  language === 'en'
                    ? 'Ask me anything about e-GP...'
                    : 'ই-জিপি সম্পর্কে যেকোনো প্রশ্ন লিখুন...'
                }
                className="max-h-[180px] min-h-[38px] flex-1 resize-none bg-transparent py-2 text-[14.5px] leading-6 text-slate-800 outline-none placeholder:text-slate-400"
              />

              {/* Send Button */}
              <button
                type="submit"
                disabled={isSendDisabled}
                className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-white shadow-xs transition-all hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                aria-label="Send question"
                title="Send (Enter)"
              >
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>

          <p className="mt-2 text-center text-[11px] text-slate-400">
            {language === 'en'
              ? 'Answers are generated from official e-GP manuals. Verify critical procurement decisions against cited rules and portal notices.'
              : 'উত্তরসমূহ অফিসিয়াল ই-জিপি ম্যানুয়াল থেকে তৈরি। গুরুত্বপূর্ণ সিদ্ধান্তের ক্ষেত্রে উদ্ধৃত বিধি ও পোর্টাল নোটিশ যাচাই করুন।'}
          </p>
        </div>
      </div>
    </main>
  );
};
