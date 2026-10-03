import React from 'react';
import { ArrowLeft, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

interface TermsPageProps {
  onBack: () => void;
}

export const TermsPage: React.FC<TermsPageProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 text-[#171717] dark:text-[#F5F5F5]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#FF5A36]/10 text-[#737373] dark:text-[#A1A1AA] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5]">
          Terms of Service
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-5 text-sm text-[#737373] dark:text-[#A1A1AA] leading-relaxed">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
          <div className="flex items-center gap-2.5 text-[#FF5A36]">
            <FileText className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F5F5]">
              1. Acceptance of Terms
            </h2>
          </div>
          <p className="text-xs">
            By accessing or using RCONNECT ("the Platform"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the application.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
          <div className="flex items-center gap-2.5 text-[#FF5A36]">
            <ShieldAlert className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F5F5]">
              2. User Conduct & Zero-Tolerance Policy
            </h2>
          </div>
          <p className="text-xs">
            RCONNECT is designed for friendly, spontaneous discovery. You agree not to engage in:
          </p>
          <ul className="text-xs space-y-1.5 list-disc list-inside text-[#737373] dark:text-[#A1A1AA] pl-1">
            <li>Harassment, threats, hate speech, or bullying of any kind.</li>
            <li>Sharing or requesting explicit, illicit, or illegal content.</li>
            <li>Spamming, commercial solicitation, or fraud.</li>
            <li>Attempting to deanonymize, dox, or harvest information about users.</li>
          </ul>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
          <div className="flex items-center gap-2.5 text-[#FF5A36]">
            <CheckCircle2 className="w-5 h-5" />
            <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F5F5]">
              3. Ephemeral Nature of Random Chats
            </h2>
          </div>
          <p className="text-xs">
            Random temporary chat messages are not permanently stored on our servers. Once either party leaves or clicks NEXT, the room and its memory buffer are permanently deleted.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
          <h2 className="text-base font-bold text-[#171717] dark:text-[#F5F5F5]">
            4. Termination & Moderation
          </h2>
          <p className="text-xs">
            We reserve the right to ban or restrict any user account that violates our safety policies or accumulates credible moderation reports from other members.
          </p>
        </div>
      </div>
    </div>
  );
};
