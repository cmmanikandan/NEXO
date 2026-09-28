import React, { useState, useEffect } from 'react';
import { X, Radio, Sparkles, ArrowLeft } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';
import { renderAvatar } from '../lib/avatars';
import { NexoToastContainer } from '../components/common/NexoToastContainer';

interface MatchingPageProps {
  onCancel: () => void;
}

const STRANGER_AVATARS = ['F1', 'M2', 'F3', 'M4', 'E1', 'F2', 'M3', 'E2', 'F4', 'M5'];

export const MatchingPage: React.FC<MatchingPageProps> = ({ onCancel }) => {
  const user = useAuthStore((state) => state.user);
  const [partnerIndex, setPartnerIndex] = useState(0);

  // Cycle through stranger avatars while scanning
  useEffect(() => {
    const interval = setInterval(() => {
      setPartnerIndex((prev) => (prev + 1) % STRANGER_AVATARS.length);
    }, 1600);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between items-center p-6 sm:p-10 bg-[#FAF8FC] dark:bg-[#0F0B12] max-w-lg mx-auto overflow-hidden">
      {/* Top Header with Back Button */}
      <div className="w-full flex items-center justify-between safe-top">
        <button
          onClick={onCancel}
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors btn-press flex items-center gap-1.5"
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-xs font-semibold hidden sm:inline">Back</span>
        </button>
        <NexoLogo size="sm" />
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#20C997] text-xs font-bold border border-emerald-200/50 dark:border-emerald-800/40">
          <span className="w-2 h-2 rounded-full bg-[#20C997] animate-ping" />
          <span>Searching</span>
        </div>
      </div>

      {/* Center Avatar Radar Scanner */}
      <div className="flex flex-col items-center text-center my-auto relative">
        <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 mb-6">
          {/* Subtle Radar Pulse Waves */}
          <div className="absolute w-72 h-72 rounded-full bg-purple-500/10 dark:bg-purple-500/20 animate-ping [animation-duration:3s]" />
          <div className="absolute w-56 h-56 rounded-full bg-teal-500/10 dark:bg-teal-500/15 animate-ping [animation-duration:2.2s]" />

          {/* Concentric Radar Rings */}
          <div className="absolute w-72 h-72 rounded-full border border-purple-200/60 dark:border-purple-900/40" />
          <div className="absolute w-52 h-52 rounded-full border border-purple-200/80 dark:border-purple-900/60" />
          <div className="absolute w-36 h-36 rounded-full border border-purple-300/80 dark:border-purple-800/80" />

          {/* Orbiting Stranger Avatars */}
          <div className="absolute -top-1 right-6 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-lg animate-bounce [animation-duration:3.2s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[partnerIndex], 'w-full h-full')}
          </div>

          <div className="absolute bottom-3 left-6 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3.6s] [animation-delay:0.4s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 2) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          <div className="absolute top-1/3 -left-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:4s] [animation-delay:0.8s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 4) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          <div className="absolute top-1/2 -right-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3.8s] [animation-delay:1.2s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 6) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          {/* Central User Avatar with Bold Glowing Ring */}
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#8B3FA3] dark:border-[#C084FC] shadow-2xl shadow-purple-950/40 z-10 flex items-center justify-center bg-white dark:bg-[#18121C]">
            {renderAvatar(user?.avatarUrl || 'M1', 'w-full h-full')}
          </div>
        </div>

        {/* Dynamic Titles */}
        <h2 className="text-2xl sm:text-3xl font-black text-[#17131A] dark:text-white mb-2 tracking-tight">
          Finding someone for you…
        </h2>
        <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] max-w-xs leading-relaxed">
          This usually takes a few seconds.
        </p>

        {/* Live scanning status */}
        <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-purple-100/70 dark:bg-purple-950/50 text-xs font-semibold text-[#5B1B66] dark:text-[#EEDCF5] shadow-sm">
          <Radio className="w-4 h-4 text-[#8B3FA3] dark:text-[#C084FC] animate-pulse" />
          <span>Scanning active peers</span>
        </div>
      </div>

      {/* Cancel Button */}
      <div className="w-full max-w-xs safe-bottom">
        <button
          onClick={onCancel}
          className="w-full py-3.5 rounded-nexo-btn font-bold text-sm border border-purple-200 dark:border-purple-900 text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-black dark:hover:text-white transition-colors flex items-center justify-center gap-2 btn-press"
        >
          <X className="w-4 h-4" />
          <span>Cancel</span>
        </button>
      </div>

      {/* Floating NEXO Toast Notification Container - does not block animation */}
      <NexoToastContainer position="global" className="bottom-24" />
    </div>
  );
};
