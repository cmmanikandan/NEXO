import React from 'react';
import { OnlineBadge } from '../components/common/OnlineBadge';
import { AVATAR_OPTIONS, renderAvatar } from '../lib/avatars';
import { Sparkles, Shield } from 'lucide-react';
import { RConnectLogo } from '../components/common/RConnectLogo';

interface HomePageProps {
  onStartMatching: () => void;
  onOpenFriends?: () => void;
  onOpenChats?: () => void;
  onOpenProfile?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartMatching,
  onOpenFriends,
  onOpenChats,
  onOpenProfile,
}) => {
  return (
    <div className="flex flex-col min-h-[calc(100dvh-4rem)] md:min-h-screen p-4 sm:p-8 max-w-lg mx-auto justify-between py-6 select-none">
      {/* Live Online Status Badge */}
      <div className="flex justify-center mb-2">
        <OnlineBadge />
      </div>

      {/* Main Hero & Community Presentation */}
      <div className="flex flex-col items-center text-center my-auto py-2 space-y-6">
        {/* Central Brand Emblem with Orbiting Avatars */}
        <div className="relative flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60 mx-auto">
          {/* Subtle warm ambient aura */}
          <div className="absolute w-44 h-44 rounded-full bg-[#FF5A36]/15 dark:bg-[#FF5A36]/20 blur-3xl -z-10 animate-pulse [animation-duration:3s]" />

          {/* Center RCONNECT Card */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-3xl bg-white dark:bg-[#19191B] shadow-lg border border-[#EDE7E3] dark:border-[#2A2A2D] flex items-center justify-center p-4 z-10 transition-transform duration-300 hover:scale-105">
            <RConnectLogo size="lg" showWordmark={false} />
          </div>

          {/* Orbiting Diverse Characters */}
          {/* Top Right */}
          <div className="absolute -top-1 -right-1 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-md animate-bounce [animation-duration:3.2s]">
            {renderAvatar('F1', 'w-full h-full')}
          </div>
          {/* Bottom Left */}
          <div className="absolute -bottom-1 -left-1 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-md animate-bounce [animation-duration:3.6s] [animation-delay:0.4s]">
            {renderAvatar('M1', 'w-full h-full')}
          </div>
          {/* Middle Left */}
          <div className="absolute top-1/2 -left-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-sm animate-bounce [animation-duration:4s] [animation-delay:0.8s]">
            {renderAvatar('F2', 'w-full h-full')}
          </div>
          {/* Middle Right */}
          <div className="absolute top-1/2 -right-3 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#19191B] shadow-sm animate-bounce [animation-duration:3.4s] [animation-delay:1.2s]">
            {renderAvatar('M2', 'w-full h-full')}
          </div>
        </div>

        {/* Hero Headings — cursive tagline */}
        <div className="space-y-1.5">
          <h1
            className="font-cursive-brand leading-tight"
            style={{
              fontWeight: 700,
              fontSize: 'clamp(2rem, 8vw, 2.75rem)',
              lineHeight: 1.15,
            }}
          >
            <span className="text-[#171717] dark:text-[#F5F5F5]">Meet Random. </span>
            <span className="text-[#FF5A36]">Connect Real.</span>
          </h1>
          <p className="text-sm text-[#737373] dark:text-[#A1A1AA] max-w-xs mx-auto leading-relaxed">
            Chat instantly with active strangers online. No registration or personal details needed.
          </p>
        </div>

        {/* Primary CTA Button */}
        <div className="w-full max-w-sm pt-2">
          <button
            type="button"
            id="start-random-chat-btn"
            onClick={onStartMatching}
            className="w-full py-4 px-6 rounded-r-btn font-extrabold text-sm sm:text-base tracking-wider bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-lg shadow-[#FF5A36]/25 flex items-center justify-center gap-2.5 btn-press group"
          >
            <Sparkles className="w-5 h-5 text-[#FFE3DB] transition-transform group-hover:rotate-12" />
            <span>START RANDOM CHAT</span>
          </button>
        </div>
      </div>

      {/* Community Avatars strip & Privacy Assurance */}
      <div className="flex flex-col items-center text-center pt-4 pb-2">
        <p className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] mb-2.5">
          Your next conversation is waiting
        </p>
        <div className="flex items-center -space-x-2">
          {AVATAR_OPTIONS.slice(0, 7).map((avatar) => (
            <div
              key={avatar.id}
              className="w-8 h-8 rounded-full overflow-hidden border-2 border-white dark:border-[#0F0F10] shadow-2xs hover:scale-110 transition-transform"
            >
              {avatar.render('w-full h-full')}
            </div>
          ))}
          <div className="w-8 h-8 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] border-2 border-white dark:border-[#0F0F10] flex items-center justify-center text-[10px] font-bold text-[#FF5A36]">
            +2k
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3 text-[11px] text-[#737373] dark:text-[#A1A1AA]">
          <Shield className="w-3.5 h-3.5 text-[#22C55E]" />
          <span>100% Anonymous & Private</span>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
