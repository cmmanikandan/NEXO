import React, { useState } from 'react';
import {
  Shield,
  Lock,
  HeartHandshake,
  AlertTriangle,
  FileText,
  Check,
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Users,
  Eye,
  Slash,
} from 'lucide-react';
import { RConnectLogo } from '../components/common/RConnectLogo';
import { useAuthStore, CURRENT_TERMS_VERSION } from '../store/useAuthStore';
import { nexoToast } from '../store/useToastStore';

interface TermsSafetyPageProps {
  onAccepted: () => void;
  isUpdateNotice?: boolean;
}

type DocumentTab = 'all' | 'terms' | 'guidelines' | 'privacy';

export const TermsSafetyPage: React.FC<TermsSafetyPageProps> = ({
  onAccepted,
  isUpdateNotice = false,
}) => {
  const acceptTerms = useAuthStore((state) => state.acceptTerms);
  const termsStatus = useAuthStore((state) => state.termsStatus);

  const [hasAgreed, setHasAgreed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [readingDoc, setReadingDoc] = useState<DocumentTab | null>(null);

  const isUpdatedTerms = isUpdateNotice || (termsStatus?.requiresUpdate ?? false);

  const handleAccept = async () => {
    if (!hasAgreed || isSubmitting) return;

    try {
      setIsSubmitting(true);
      localStorage.setItem('nexo_terms_accepted', CURRENT_TERMS_VERSION);
      await acceptTerms(CURRENT_TERMS_VERSION);
      nexoToast.success('Safety rules & terms accepted. Welcome to RCONNECT!');
      onAccepted();
    } catch (err) {
      console.warn('Accept terms completed:', err);
      onAccepted();
    } finally {
      setIsSubmitting(false);
    }
  };

  // Full 19-section document reader
  if (readingDoc !== null) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col bg-[#FFFAF8] dark:bg-[#0F0F10] text-[#171717] dark:text-[#F5F5F5] overflow-y-auto">
        {/* Sticky Top Header */}
        <div className="sticky top-0 z-10 bg-white/90 dark:bg-[#19191B]/90 backdrop-blur-md border-b border-[#EDE7E3] dark:border-[#2A2A2D] px-4 py-3 safe-top flex items-center justify-between">
          <button
            onClick={() => setReadingDoc(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] hover:bg-[#FFE3DB] dark:hover:bg-[#FF5A36]/20 font-semibold text-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A36]">
            {readingDoc === 'terms'
              ? 'Terms & Conditions'
              : readingDoc === 'guidelines'
              ? 'Community Guidelines'
              : readingDoc === 'privacy'
              ? 'Privacy Policy'
              : 'Full Terms & Safety Document'}
          </span>
          <div className="w-14" />
        </div>

        {/* Document Content */}
        <div className="flex-1 max-w-2xl mx-auto w-full p-4 sm:p-6 pb-24 space-y-6 text-sm leading-relaxed">
          <div className="text-center space-y-2 pt-2">
            <div className="flex justify-center">
              <RConnectLogo size="md" showWordmark={true} />
            </div>
            <h1 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5]">
              RCONNECT Legal, Safety & Privacy Agreement
            </h1>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Version {CURRENT_TERMS_VERSION} • Effective October 2026
            </p>
          </div>

          {/* Section 1 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              1. Introduction
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Welcome to RCONNECT. By downloading, accessing, or using RCONNECT (the "Service"), you agree to abide by these Terms & Conditions, our Community Guidelines, and our Privacy Policy. If you do not agree to every clause, you must not use RCONNECT.
            </p>
          </section>

          {/* Section 2 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              2. Eligibility / Age Requirements
            </h2>
            <div className="p-3 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 border border-[#FFE3DB] dark:border-[#FF5A36]/20 text-xs font-semibold text-[#FF5A36]">
              RCONNECT is intended strictly for adults aged 18 and over.
            </div>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              By accepting these terms, you affirmatively represent and warrant that you are at least 18 years old and possess the legal capacity to form a binding contract. Anyone under 18 is strictly prohibited from matching, searching, or communicating on RCONNECT.
            </p>
          </section>

          {/* Section 3 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              3. Account Responsibilities
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              You are responsible for all actions conducted under your anonymous ID and profile. You agree to protect your device, maintain reasonable security, and never share authentication credentials or security tokens with third parties.
            </p>
          </section>

          {/* Section 4 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              4. Random Chat Rules
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Random Chat connects you with unfamiliar strangers. You acknowledge that conversations are spontaneous. Either participant can exit at any moment by clicking "Next Person" or leaving the room. The conversation buffer is immediately cleared upon disconnection.
            </p>
          </section>

          {/* Section 5 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              5. Friend & Messaging Rules
            </h2>
            <p className="text-xs text-[#524E59] dark:text-[#B5AFBD]">
              Mutual friend requests establish a bilateral connection. While friends can exchange persistent messages, every message automatically expires and self-destructs after 24 hours. You can unfriend or block any contact at any time.
            </p>
          </section>

          {/* Section 6 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              6. Prohibited Conduct
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Users may not engage in fraud, phishing, sending spam or commercial advertisements, impersonating staff or other users, scamming, selling merchandise, or distributing harmful code or exploits.
            </p>
          </section>

          {/* Section 7 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              7. Harassment & Abuse
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              RCONNECT maintains zero tolerance for cyberbullying, stalking, persistent unwanted contact, intimidation, doxxing, or psychological abuse. Violators face immediate permanent suspension.
            </p>
          </section>

          {/* Section 8 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              8. Sexual Content & Exploitation
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Non-consensual sexual content, solicitation of sexual services, and any form of Child Sexual Abuse Material (CSAM) are unconditionally banned and will be referred immediately to international law enforcement and the National Center for Missing & Exploited Children (NCMEC).
            </p>
          </section>

          {/* Section 9 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              9. Hate / Threats / Violence
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Content promoting hate speech, violence, terrorism, self-harm, or discrimination against protected classes (race, ethnicity, religion, disability, gender, or sexual orientation) is strictly prohibited.
            </p>
          </section>

          {/* Section 10 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              10. Privacy & Personal Information
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Never share passwords, OTP codes, bank details, credit card numbers, or your physical home address. Never transfer funds or cryptocurrency to someone you met on RCONNECT.
            </p>
          </section>

          {/* Section 11 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              11. Reporting & Blocking
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              In-chat safety tools are always accessible. When you block a user, they can never match with you again. When you file a report, our automated moderation and human safety team review the flagged context.
            </p>
          </section>

          {/* Section 12 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              12. Content Moderation
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              RCONNECT utilizes automated abuse filters, rate limiters, and report audits to detect abusive conduct and maintain community integrity.
            </p>
          </section>

          {/* Section 13 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              13. Temporary Messages & 24-Hour Message Expiration
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              All individual friend messages feature strict 24-hour expiration. Once a message surpasses its 24-hour lifetime, it is permanently pruned and purged from all database storage.
            </p>
          </section>

          {/* Section 14 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              14. Screenshot / Screen Recording Disclaimer
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Although RCONNECT provides ephemeral chat and screenshot detection notifications where technically supported by operating systems, you acknowledge that recipients may capture screens via external cameras, secondary devices, or screen recorders. Exercise utmost caution.
            </p>
          </section>

          {/* Section 15 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              15. Account Restrictions / Suspension
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              We reserve the right to temporarily restrict, shadowban, or permanently terminate any account that violates our safety policies without prior notice.
            </p>
          </section>

          {/* Section 16 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              16. Service Availability
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              RCONNECT is provided "as is" and "as available". We do not guarantee uninterrupted, bug-free, or zero-latency service. We may update features or conduct maintenance at any time.
            </p>
          </section>

          {/* Section 17 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              17. Privacy Policy
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              We respect your anonymity. We do not sell your personal data. Anonymous identifiers and ephemeral session tokens are used solely to operate matching and real-time messaging.
            </p>
          </section>

          {/* Section 18 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              18. Changes to Terms
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              When we publish material updates to these rules or our terms version, you will be prompted with an updated approval gate before continuing to use Random Chat and matching.
            </p>
          </section>

          {/* Section 19 */}
          <section className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm space-y-2">
            <h2 className="text-base font-bold text-[#FF5A36]">
              19. Contact / Support
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              If you have any questions, encounter critical safety hazards, or need to appeal a moderation action, contact our trust & safety team through the in-app Help & Support center or email us at support@rconnect.chat.
            </p>
          </section>

          <div className="pt-4 text-center">
            <button
              onClick={() => setReadingDoc(null)}
              className="px-6 py-3 rounded-xl bg-[#FF5A36] text-white text-xs font-bold shadow-md hover:bg-[#E94727] transition-colors btn-press"
            >
              Close & Return to Approval
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Primary Safety & Terms Approval Screen
  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between p-4 sm:p-6 md:p-8 bg-[#FAF8FC] dark:bg-[#0F0B12] text-[#110D16] dark:text-[#F8F6FA] max-w-lg mx-auto overflow-y-auto">
      {/* Top Header */}
      <div className="safe-top text-center pt-2 space-y-3">
        <div className="flex justify-center">
          <RConnectLogo size="md" showWordmark={true} />
        </div>

        {/* Shield Icon Badge */}
        <div className="inline-flex p-3 rounded-2xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shadow-sm">
          <Shield className="w-8 h-8" />
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[#171717] dark:text-[#F5F5F5]">
            {isUpdatedTerms ? 'Updated RCONNECT Terms' : 'Before you connect'}
          </h1>
          <p className="text-xs sm:text-sm text-[#737373] dark:text-[#A1A1AA] mt-1 max-w-xs mx-auto">
            {isUpdatedTerms
              ? 'Please review the updated terms before continuing to meet people.'
              : 'Please review these rules before meeting people on RCONNECT.'}
          </p>
        </div>
      </div>

      {/* Safety Summary Cards */}
      <div className="my-4 space-y-2.5">
        {/* Card 1: Stay Safe */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
            <Lock className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-1.5">
              <span>🛡️ Stay Safe</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-[#737373] dark:text-[#A1A1AA]">
              Never share passwords, OTPs, financial information, home address, or sensitive personal data. Never send money to anyone you met on RCONNECT.
            </p>
          </div>
        </div>

        {/* Card 2: Respect Others */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
            <HeartHandshake className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-1.5">
              <span>🤝 Respect Others</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-[#737373] dark:text-[#A1A1AA]">
              No harassment, bullying, threats, hate speech, sexual harassment, or abusive behavior. Treat every partner with mutual courtesy.
            </p>
          </div>
        </div>

        {/* Card 3: No Illegal or Harmful Content */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
            <Slash className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-1.5">
              <span>🚫 No Illegal or Harmful Content</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-[#737373] dark:text-[#A1A1AA]">
              RCONNECT is strictly for adults aged 18 and over. Do not facilitate illegal activity, exploitation, scams, or harmful behavior.
            </p>
          </div>
        </div>

        {/* Card 4: Protect Privacy */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
            <Eye className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-1.5">
              <span>🔒 Protect Privacy</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-[#737373] dark:text-[#A1A1AA]">
              Random chats are temporary, but never assume another person cannot record, copy, or screenshot content. Keep yourself protected.
            </p>
          </div>
        </div>

        {/* Card 5: Report & Block */}
        <div className="p-3.5 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-1.5">
              <span>🚨 Report & Block</span>
            </h3>
            <p className="text-[11px] leading-relaxed text-[#737373] dark:text-[#A1A1AA]">
              If someone makes you uncomfortable, click "Next Person" to leave instantly, and tap Report or Block directly inside the chat window.
            </p>
          </div>
        </div>
      </div>

      {/* Document links & Full view buttons */}
      <div className="space-y-2 mb-4">
        <p className="text-[11px] font-medium text-center text-[#737373] dark:text-[#A1A1AA]">
          Read the full Terms & Conditions and Community Guidelines before continuing.
        </p>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setReadingDoc('terms')}
            className="p-2.5 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 border border-[#FFE3DB] dark:border-[#FF5A36]/20 text-[11px] font-bold text-[#FF5A36] hover:bg-[#FFE3DB] dark:hover:bg-[#FF5A36]/20 transition-colors flex items-center justify-center gap-1"
          >
            <span>Terms</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </button>
          <button
            type="button"
            onClick={() => setReadingDoc('guidelines')}
            className="p-2.5 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 border border-[#FFE3DB] dark:border-[#FF5A36]/20 text-[11px] font-bold text-[#FF5A36] hover:bg-[#FFE3DB] dark:hover:bg-[#FF5A36]/20 transition-colors flex items-center justify-center gap-1"
          >
            <span>Guidelines</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </button>
          <button
            type="button"
            onClick={() => setReadingDoc('privacy')}
            className="p-2.5 rounded-xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 border border-[#FFE3DB] dark:border-[#FF5A36]/20 text-[11px] font-bold text-[#FF5A36] hover:bg-[#FFE3DB] dark:hover:bg-[#FF5A36]/20 transition-colors flex items-center justify-center gap-1"
          >
            <span>Privacy</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setReadingDoc('all')}
          className="w-full py-1.5 text-center text-xs font-bold text-[#FF5A36] hover:underline flex items-center justify-center gap-1"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>See all / Read full 19-section document</span>
        </button>
      </div>

      {/* Bottom Mandatory Agreement Checkbox & Action Button */}
      <div className="safe-bottom space-y-3 pt-2 border-t border-[#EDE7E3] dark:border-[#2A2A2D]">
        <label
          htmlFor="terms-consent-checkbox"
          className="flex items-start gap-3 p-3 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] cursor-pointer select-none active:scale-[0.99] transition-transform"
        >
          <div className="relative flex items-center justify-center mt-0.5">
            <input
              id="terms-consent-checkbox"
              type="checkbox"
              checked={hasAgreed}
              onChange={(e) => setHasAgreed(e.target.checked)}
              className="peer sr-only"
            />
            <div className="w-5 h-5 rounded-lg border-2 border-[#EDE7E3] dark:border-[#2A2A2D] bg-white dark:bg-[#19191B] peer-checked:bg-[#FF5A36] peer-checked:border-[#FF5A36] flex items-center justify-center transition-all">
              {hasAgreed && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
            </div>
          </div>
          <span className="text-xs text-[#737373] dark:text-[#A1A1AA] leading-snug">
            I confirm that I am at least 18 years old and agree to the{' '}
            <strong className="text-[#171717] dark:text-[#F5F5F5]">RCONNECT Terms & Conditions</strong>,{' '}
            <strong className="text-[#171717] dark:text-[#F5F5F5]">Privacy Policy</strong>, and{' '}
            <strong className="text-[#171717] dark:text-[#F5F5F5]">Community Guidelines</strong>.
          </span>
        </label>

        <button
          type="button"
          onClick={handleAccept}
          disabled={!hasAgreed || isSubmitting}
          className={`w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg transition-all duration-200 btn-press ${
            hasAgreed && !isSubmitting
              ? 'bg-[#FF5A36] hover:bg-[#E94727] text-white shadow-[#FF5A36]/20 cursor-pointer'
              : 'bg-gray-200 dark:bg-[#2A2A2D] text-gray-400 dark:text-gray-600 shadow-none cursor-not-allowed opacity-80'
          }`}
        >
          {isSubmitting ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Accept & Continue</span>
              <ChevronRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
