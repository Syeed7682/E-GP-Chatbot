import React, { useRef, useEffect } from 'react';
import {
  Send,
  Paperclip,
  X,
  AlertCircle,
  ChevronRight,
  FileText,
  ShieldCheck,
  BarChart3,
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
    const maxHeight = 160;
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
      label: language === 'en' ? 'Tender Management' : 'দরপত্র ব্যবস্থাপনা',
      prompt: 'How do I create and publish a tender notice?',
      Icon: FileText,
      iconBg: 'bg-[#DCEBFF] text-[#155EEF]',
    },
    {
      label: language === 'en' ? 'Registration Help' : 'নিবন্ধন সহায়তা',
      prompt: 'How do I register as a tenderer on e-GP?',
      Icon: ShieldCheck,
      iconBg: 'bg-[#DCFCE7] text-[#15803D]',
    },
    {
      label: language === 'en' ? 'Evaluation Guidance' : 'মূল্যায়ন নির্দেশিকা',
      prompt: 'How do I prepare a tender evaluation report?',
      Icon: BarChart3,
      iconBg: 'bg-[#F3E8FF] text-[#7E22CE]',
    },
    {
      label: language === 'en' ? 'Learn a Concept' : 'ধারণা জানুন',
      prompt: 'What is a Women Owned Enterprise?',
      Icon: Lightbulb,
      iconBg: 'bg-[#FFEDD5] text-[#EA580C]',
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
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-6 md:px-10">
        {!hasConversation ? (
          /* OPEN AIRY WELCOME SCREEN — floats cleanly over Bangladesh monument bg */
          <div className="mx-auto flex min-h-full w-full max-w-[820px] flex-col items-center justify-center py-4 sm:py-6">
            {/* Government Seal */}
            <div className="flex h-[84px] w-[84px] items-center justify-center overflow-hidden rounded-full bg-white p-1 shadow-[0_8px_24px_-8px_rgba(11,33,74,0.22)] ring-1 ring-white sm:h-[96px] sm:w-[96px]">
              <img
                src="/govt-seal.png"
                alt="Government of Bangladesh seal"
                className="h-full w-full rounded-full object-contain"
              />
            </div>

            {/* Hero Headline with Royal Blue accent word */}
            <h2 className="mt-5 text-center text-[30px] font-extrabold tracking-tight text-[#0B214A] sm:text-[42px] sm:leading-[1.15]">
              {language === 'en' ? (
                <>
                  How can I help you <span className="text-[#155EEF]">today?</span>
                </>
              ) : (
                <>
                  আজ আপনাকে কীভাবে <span className="text-[#155EEF]">সাহায্য করতে পারি?</span>
                </>
              )}
            </h2>

            {/* Clean Two-Line Subtitle */}
            <p className="mt-3 max-w-xl text-center text-[14.5px] leading-relaxed text-[#334155] sm:text-[16px]">
              {language === 'en' ? (
                <>
                  Ask about e-GP registration, procedures, or upload a portal screenshot.
                  <br className="hidden sm:inline" /> Answers are grounded in the official e-GP New
                  User Registration Manual.
                </>
              ) : (
                <>
                  ই-জিপি নিবন্ধন, প্রক্রিয়া বা পোর্টাল স্ক্রিনশট সম্পর্কে প্রশ্ন করুন।
                  <br className="hidden sm:inline" /> উত্তরসমূহ অফিসিয়াল ই-জিপি নতুন ব্যবহারকারী
                  নিবন্ধন ম্যানুয়াল থেকে যাচাইকৃত।
                </>
              )}
            </p>

            {/* 2×2 Horizontal Suggestion Cards */}
            <div className="mt-7 grid w-full gap-3.5 sm:grid-cols-2">
              {suggestions.map(({ label, prompt, Icon, iconBg }) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendMessage(prompt)}
                  disabled={isLoading}
                  className="group flex items-center gap-3.5 rounded-2xl border border-white/90 bg-white/88 px-4 py-3.5 text-left shadow-[0_8px_24px_-12px_rgba(11,33,74,0.16)] backdrop-blur-md transition-all duration-150 hover:-translate-y-0.5 hover:border-[#155EEF]/35 hover:bg-white hover:shadow-[0_12px_28px_-12px_rgba(21,94,239,0.22)] disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label={`Ask: ${prompt}`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14.5px] font-bold text-[#0B214A]">
                      {label}
                    </span>
                    <span className="mt-0.5 block truncate text-[12.5px] text-[#475569]">
                      {prompt}
                    </span>
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF4FF] text-[#155EEF] transition-colors group-hover:bg-[#155EEF] group-hover:text-white">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                </button>
              ))}
            </div>

            {/* Subtle Hint Divider */}
            <div className="mt-7 flex w-full max-w-xl items-center gap-4 text-[12px] text-[#475569]">
              <span className="h-px flex-1 bg-[#94A3B8]/40" />
              <span className="shrink-0 font-medium">
                {language === 'en'
                  ? 'Press Enter to send • Shift + Enter for a new line'
                  : 'পাঠাতে Enter চাপুন • নতুন লাইনের জন্য Shift + Enter'}
              </span>
              <span className="h-px flex-1 bg-[#94A3B8]/40" />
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
                    <div className="min-w-0 max-w-[88%] rounded-2xl rounded-tr-sm bg-[#155EEF] px-4 py-3 text-white shadow-sm sm:max-w-[75%] sm:px-5">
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
                <div className="inline-flex items-center gap-3 rounded-2xl border border-[#DCE6F3] bg-white px-4 py-3 text-sm text-[#0B214A] shadow-xs">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#155EEF] border-t-transparent" />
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

      {/* Floating Pill Chat Input Bar */}
      <div
        className={`shrink-0 px-3 pt-2 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-[max(1.1rem,env(safe-area-inset-bottom))] ${
          hasConversation
            ? 'border-t border-[#DCE6F3]/80 bg-white/85 backdrop-blur-xl'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto w-full max-w-[960px]">
          {/* Attached Screenshot Preview Chip */}
          {uploadedImage && (
            <div className="mb-2 flex items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white/95 py-1.5 pl-2 pr-2.5 text-xs text-[#0B214A] shadow-sm">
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
                  className="rounded-md p-0.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-600"
                  title="Remove screenshot"
                  aria-label="Remove attached screenshot"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          <form onSubmit={handleFormSubmit}>
            <div className="flex items-end gap-2 rounded-[28px] border border-[#DCE6F3] bg-white/96 py-2 pl-3 pr-2.5 shadow-[0_10px_30px_-10px_rgba(11,33,74,0.18)] backdrop-blur-md transition-all focus-within:border-[#155EEF] focus-within:ring-4 focus-within:ring-[#155EEF]/12">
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
                className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-[#EEF4FF] hover:text-[#155EEF]"
                title="Attach e-GP portal screenshot"
                aria-label="Attach portal screenshot"
              >
                <Paperclip className="h-[19px] w-[19px]" />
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
                className="max-h-[160px] min-h-[42px] flex-1 resize-none bg-transparent py-2.5 text-[15px] leading-6 text-[#0B214A] outline-none placeholder:text-slate-400"
              />

              {/* Circular Royal Blue Send Button */}
              <button
                type="submit"
                disabled={isSendDisabled}
                className="mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#155EEF] text-white shadow-[0_6px_14px_-4px_rgba(21,94,239,0.7)] transition-all hover:bg-[#1049C5] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none sm:h-11 sm:w-11"
                aria-label="Send question"
                title="Send (Enter)"
              >
                {isLoading ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <Send className="h-[18px] w-[18px]" />
                )}
              </button>
            </div>
          </form>

          {/* Subtle Verification Disclaimer */}
          <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#475569]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#15803D]" />
            <span>
              {language === 'en'
                ? 'AI guidance can be reviewed against the cited manual pages before official action.'
                : 'চূড়ান্ত সরকারি পদক্ষেপের আগে উদ্ধৃত ম্যানুয়াল পৃষ্ঠার সাথে এআই নির্দেশনা যাচাই করুন।'}
            </span>
          </p>
        </div>
      </div>
    </main>
  );
};
