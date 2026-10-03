import React from 'react';
import { ArrowLeft, Shield, EyeOff, Lock, Trash2, Ban, MapPinOff } from 'lucide-react';

interface PrivacyPageProps {
  onBack: () => void;
}

export const PrivacyPage: React.FC<PrivacyPageProps> = ({ onBack }) => {
  const privacyPillars = [
    {
      icon: EyeOff,
      title: 'Complete Anonymity',
      desc: 'You are identified only by a generated anonymous number (e.g. Anonymous #4821). No email or phone number is ever requested or shown to strangers.',
    },
    {
      icon: Lock,
      title: 'Firebase UID is Private',
      desc: 'Your internal Firebase authentication UID is strictly protected on our server and never sent to any peer or stranger.',
    },
    {
      icon: MapPinOff,
      title: 'No Location Tracking',
      desc: 'RCONNECT never tracks or exposes your exact GPS or physical coordinates to anyone.',
    },
    {
      icon: Trash2,
      title: 'Ephemeral Random Conversations',
      desc: 'Random chat messages live only in memory while your temporary session is open. When you press Next Person, all messages are immediately purged and never saved in any database.',
    },
    {
      icon: Ban,
      title: 'Ironclad Block Protection',
      desc: 'When you block a user, our matchmaking algorithm guarantees you will never be matched with that person again.',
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
          Privacy & Safety
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-4">
        {/* Banner */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#FF5A36] to-[#E94727] text-white shadow-lg shadow-[#FF5A36]/20">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-6 h-6 text-white" />
            <h2 className="text-lg font-bold">Privacy-First Architecture</h2>
          </div>
          <p className="text-xs text-white/90 leading-relaxed">
            RCONNECT is built from the ground up for safe, respectful, anonymous discovery. Here is our pledge to you.
          </p>
        </div>

        {/* Pillars */}
        <div className="space-y-3">
          {privacyPillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-sm flex items-start gap-3.5"
              >
                <div className="p-2.5 rounded-2xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 stroke-[1.9]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] mb-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA] leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Safety Note */}
        <div className="p-4 rounded-2xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 border border-[#FFE3DB] dark:border-[#FF5A36]/20 text-center">
          <p className="text-xs text-[#FF5A36] font-medium leading-relaxed">
            Stay respectful. If something feels wrong, you can leave, block, or report at any time with one tap.
          </p>
        </div>
      </div>
    </div>
  );
};
