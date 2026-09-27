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
      desc: 'NEXO never tracks or exposes your exact GPS or physical coordinates to anyone.',
    },
    {
      icon: Trash2,
      title: 'Ephemeral Random Conversations',
      desc: 'Random chat messages live only in memory while your temporary session is open. When you press Next, all messages are immediately purged and never saved in any database.',
    },
    {
      icon: Ban,
      title: 'Ironclad Block Protection',
      desc: 'When you block a user, our matchmaking algorithm guarantees you will never be matched with that person again.',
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
          Privacy & Safety
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-4">
        {/* Banner */}
        <div className="p-5 rounded-nexo-card bg-gradient-to-br from-[#5B1B66] to-[#8B3FA3] text-white shadow-lg shadow-purple-950/20">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-6 h-6 text-purple-200" />
            <h2 className="text-lg font-bold">Privacy-First Architecture</h2>
          </div>
          <p className="text-xs text-purple-100 leading-relaxed">
            NEXO is built from the ground up for safe, respectful, anonymous discovery. Here is our pledge to you.
          </p>
        </div>

        {/* Pillars */}
        <div className="space-y-3">
          {privacyPillars.map((p, idx) => {
            const Icon = p.icon;
            return (
              <div
                key={idx}
                className="p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm flex items-start gap-3.5"
              >
                <div className="p-2.5 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#C084FC] shrink-0 mt-0.5">
                  <Icon className="w-5 h-5 stroke-[1.9]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17131A] dark:text-white mb-1">
                    {p.title}
                  </h3>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] leading-relaxed">
                    {p.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Safety Note */}
        <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-center">
          <p className="text-xs text-[#5B1B66] dark:text-[#EEDCF5] font-medium leading-relaxed">
            Stay respectful. If something feels wrong, you can leave, block, or report at any time with one tap.
          </p>
        </div>
      </div>
    </div>
  );
};
