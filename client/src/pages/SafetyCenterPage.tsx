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
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#17131A] dark:text-white">
          Safety Center
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-4">
        {/* Hero banner */}
        <div className="p-6 rounded-nexo-card bg-gradient-to-br from-[#5B1B66] via-[#8B3FA3] to-[#20C997] text-white shadow-xl shadow-purple-950/20">
          <div className="flex items-center gap-2.5 mb-2">
            <Shield className="w-6 h-6 text-yellow-300" />
            <h2 className="text-xl font-extrabold">Your Safety Comes First</h2>
          </div>
          <p className="text-xs text-purple-100 leading-relaxed">
            NEXO is built with multi-layered privacy to guarantee you have a friendly, secure, and respectful experience at all times.
          </p>
        </div>

        {/* Actionable Tips */}
        <div className="space-y-3">
          {safetyTips.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm flex items-start gap-3.5"
              >
                <div className="p-2.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#C084FC] shrink-0 mt-0.5">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17131A] dark:text-white mb-1">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] leading-relaxed">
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
          className="w-full py-4 rounded-nexo-btn font-bold text-sm bg-white dark:bg-[#18121C] border border-purple-200 dark:border-purple-900 text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-all flex items-center justify-center gap-2 shadow-sm btn-press"
        >
          <AlertCircle className="w-4 h-4 text-[#8B3FA3] dark:text-[#C084FC]" />
          <span>Read Community Guidelines</span>
        </button>
      </div>
    </div>
  );
};
