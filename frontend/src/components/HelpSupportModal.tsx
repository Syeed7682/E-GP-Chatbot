import React, { useEffect } from 'react';
import { X, Phone, PhoneCall, Mail, Globe, Building2, ExternalLink } from 'lucide-react';

interface HelpSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'en' | 'bn';
}

export const HelpSupportModal: React.FC<HelpSupportModalProps> = ({
  isOpen,
  onClose,
  language,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F46]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-support-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white text-[#334155] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1F46] px-5 py-4 text-white sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#15803D] text-white">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <h3 id="help-support-title" className="text-sm font-bold tracking-tight sm:text-[15px]">
                {language === 'en' ? 'Help & Support' : 'সহায়তা ও সাপোর্ট'}
              </h3>
              <p className="text-[11.5px] text-blue-100/80">
                {language === 'en'
                  ? 'Official Bangladesh e-GP Helpdesk Contacts'
                  : 'বাংলাদেশ ই-জিপি অফিসিয়াল হেল্পডেস্ক যোগাযোগ'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help and support"
            className="rounded-lg p-1.5 text-blue-100 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contact Details */}
        <div className="space-y-3 p-5 sm:p-6">
          <p className="text-[13px] leading-relaxed text-[#475569]">
            {language === 'en'
              ? 'For account issues, technical troubleshooting, or official procurement clarifications not covered in the manual, contact the e-GP Helpdesk directly:'
              : 'অ্যাকাউন্ট সমস্যা, কারিগরি সহায়তা বা ম্যানুয়ালের বাইরের যেকোনো তথ্যের জন্য সরাসরি ই-জিপি হেল্পডেস্কে যোগাযোগ করুন:'}
          </p>

          <div className="space-y-2.5">
            {/* Hotline */}
            <div className="flex items-start gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#15803D] text-white">
                <Phone className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                  📞 e-GP Helpdesk Hotline
                </p>
                <a
                  href="tel:16575"
                  className="text-lg font-extrabold tracking-tight text-[#0B1F46] hover:text-[#155EEF]"
                >
                  16575
                </a>
                <p className="text-[12px] text-[#475569]">
                  from any mobile network in Bangladesh
                </p>
              </div>
            </div>

            {/* Telephone */}
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                <PhoneCall className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  ☎️ Telephone Support
                </p>
                <p className="mt-0.5 text-[13.5px] font-semibold text-[#0B1F46]">
                  +880 9609112233 / +880 1762625528–31
                </p>
              </div>
            </div>

            {/* Email */}
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                <Mail className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  ✉️ Email Support
                </p>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[13px] font-medium">
                  <a
                    href="mailto:helpdesk@eprocure.gov.bd"
                    className="text-[#155EEF] underline decoration-blue-200 underline-offset-2 hover:text-[#0B1F46]"
                  >
                    helpdesk@eprocure.gov.bd
                  </a>
                  <span className="text-slate-400">/</span>
                  <a
                    href="mailto:e-gphelpdesk@cptu.gov.bd"
                    className="text-[#155EEF] underline decoration-blue-200 underline-offset-2 hover:text-[#0B1F46]"
                  >
                    e-gphelpdesk@cptu.gov.bd
                  </a>
                </div>
              </div>
            </div>

            {/* Official Portal */}
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#155EEF]">
                <Globe className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  🌐 Official Portal
                </p>
                <a
                  href="https://www.eprocure.gov.bd"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#155EEF] underline decoration-blue-200 underline-offset-2 hover:text-[#0B1F46]"
                >
                  https://www.eprocure.gov.bd
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Authority */}
            <div className="flex items-start gap-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#0B1F46]">
                <Building2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  🏢 Authority
                </p>
                <p className="mt-0.5 text-[13px] font-medium leading-5 text-[#0B1F46]">
                  Bangladesh Public Procurement Authority (BPPA) / CPTU, IMED, Ministry of Planning
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#E2E8F0] bg-[#F8FAFD] px-5 py-3 sm:px-6">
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
