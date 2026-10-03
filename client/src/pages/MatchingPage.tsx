import React, { useState, useEffect } from 'react';
import { X, Radio, ArrowLeft } from 'lucide-react';
import { RConnectLogo } from '../components/common/RConnectLogo';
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
    <div className="fixed inset-0 z-40 flex flex-col justify-between items-center p-6 sm:p-10 bg-[#FFFAF8] dark:bg-[#0F0F10] text-[#171717] dark:text-[#F5F5F5] max-w-lg mx-auto overflow-hidden select-none">
      {/* Top Header with Back Button */}
      <div className="w-full flex items-center justify-between safe-top">
        <button
          onClick={onCancel}
          className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] text-[#737373] dark:text-[#A1A1AA] transition-colors btn-press flex items-center gap-1.5"
          title="Back to Home"
          aria-label="Back to Home"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="text-xs font-semibold hidden sm:inline">Back</span>
        </button>

        <RConnectLogo size="sm" showWordmark={true} />

        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] text-xs font-bold border border-[#FFE3DB] dark:border-[#2A2A2D]">
          <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-ping" />
          <span>Searching</span>
        </div>
      </div>

      {/* Center Avatar Radar Scanner */}
      <div className="flex flex-col items-center text-center my-auto relative">
        <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 mb-6">
          {/* Subtle Radar Pulse Waves */}
          <div className="absolute w-72 h-72 rounded-full bg-[#FF5A36]/10 dark:bg-[#FF5A36]/15 animate-ping [animation-duration:3s]" />
          <div className="absolute w-56 h-56 rounded-full bg-[#FF5A36]/10 dark:bg-[#FF5A36]/12 animate-ping [animation-duration:2.2s]" />

          {/* Concentric Radar Rings */}
          <div className="absolute w-72 h-72 rounded-full border border-[#EDE7E3] dark:border-[#2A2A2D]" />
          <div className="absolute w-52 h-52 rounded-full border border-[#EDE7E3] dark:border-[#2A2A2D]" />
          <div className="absolute w-36 h-36 rounded-full border border-[#FFE3DB] dark:border-[#2A2A2D]" />

          {/* Orbiting Stranger Avatars */}
          <div className="absolute -top-1 right-6 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-md animate-bounce [animation-duration:3.2s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[partnerIndex], 'w-full h-full')}
          </div>

          <div className="absolute bottom-3 left-6 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-sm animate-bounce [animation-duration:3.6s] [animation-delay:0.4s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 2) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          <div className="absolute top-1/3 -left-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-sm animate-bounce [animation-duration:4s] [animation-delay:0.8s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 4) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          <div className="absolute top-1/2 -right-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-sm animate-bounce [animation-duration:3.8s] [animation-delay:1.2s] transition-all duration-500 flex items-center justify-center">
            {renderAvatar(STRANGER_AVATARS[(partnerIndex + 6) % STRANGER_AVATARS.length], 'w-full h-full')}
          </div>

          {/* Central User Avatar with Bold Glowing Ring */}
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#FF5A36] shadow-xl z-10 flex items-center justify-center bg-white dark:bg-[#19191B]">
            {renderAvatar(user?.avatarUrl || 'M1', 'w-full h-full')}
          </div>
        </div>

        {/* Dynamic Titles */}
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-2 tracking-tight">
          Searching for someone...
        </h2>
        <p className="text-sm text-[#737373] dark:text-[#A1A1AA] max-w-xs leading-relaxed">
          Matching you with an active peer. This usually takes just a few seconds.
        </p>

        {/* Live scanning status */}
        <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] text-xs font-semibold text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
          <Radio className="w-4 h-4 text-[#FF5A36] animate-pulse" />
          <span>Scanning active peers</span>
        </div>
      </div>

      {/* Cancel Button */}
      <div className="w-full max-w-xs safe-bottom">
        <button
          onClick={onCancel}
          className="w-full py-3.5 rounded-r-btn font-bold text-sm border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] hover:text-[#171717] dark:hover:text-white transition-colors flex items-center justify-center gap-2 btn-press"
        >
          <X className="w-4 h-4" />
          <span>Cancel</span>
        </button>
      </div>

      {/* Floating Toast Notification Container */}
      <NexoToastContainer position="global" className="bottom-24" />
    </div>
  );
};

export default MatchingPage;
