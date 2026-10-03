import React from 'react';
import { ArrowLeft, Shield, EyeOff, Ban, Flag, HeartHandshake, AlertCircle } from 'lucide-react';

interface SafetyCenterPageProps {
  onBack: () => void;
  onOpenGuidelines: () => void;
}

export const SafetyCenterPage: React.FC<SafetyCenterPageProps> = ({ onBack, onOpenGuidelines }) => {
  const safetyTips = [
    {
      icon: EyeOff,
      title: 'Keep Personal Info Secret',
      desc: 'Never share your real name, phone number, home address, school, or financial details with strangers online.',
    },
    {
      icon: Ban,
      title: 'Instant Block Protection',
      desc: 'If someone is rude or makes you uncomfortable, tap Block immediately. You will be instantly disconnected and never paired again.',
    },
    {
      icon: Flag,
      title: 'Community Reporting',
      desc: 'Our moderation system checks all submitted reports. Users engaging in harmful behavior are permanently banned.',
    },
    {
      icon: HeartHandshake,
      title: 'Consent Matters',
      desc: 'Both users must actively accept a friend request before any permanent messaging or profile connection can occur.',
    },
  ];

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
          Safety Center
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-4">
        {/* Hero banner */}
        <div className="p-6 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#E94727] text-white shadow-xl shadow-[#FF5A36]/20">
          <div className="flex items-center gap-2.5 mb-2">
            <Shield className="w-6 h-6 text-white" />
            <h2 className="text-xl font-extrabold">Your Safety Comes First</h2>
          </div>
          <p className="text-xs text-white/90 leading-relaxed">
            RCONNECT is built with multi-layered privacy to guarantee you have a friendly, secure, and respectful experience at all times.
          </p>
        </div>

        {/* Actionable Tips */}
        <div className="space-y-3">
          {safetyTips.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3.5"
              >
                <div className="p-2.5 rounded-2xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] mb-1">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA] leading-relaxed">
                    {tip.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Community Guidelines trigger button */}
        <button
          onClick={onOpenGuidelines}
          className="w-full py-4 rounded-xl font-bold text-sm bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#171717] dark:text-[#F5F5F5] hover:border-[#FF5A36] hover:text-[#FF5A36] dark:hover:border-[#FF5A36] dark:hover:text-[#FF5A36] transition-all flex items-center justify-center gap-2 shadow-xs btn-press"
        >
          <AlertCircle className="w-4 h-4 text-[#FF5A36]" />
          <span>Read Community Guidelines</span>
        </button>
      </div>
    </div>
  );
};
