import React from 'react';
import { OnlineBadge } from '../components/common/OnlineBadge';
import { AVATAR_OPTIONS, renderAvatar } from '../lib/avatars';
import { Users, Sparkles, Shield, MessageSquare, UserCheck } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

interface HomePageProps {
  onStartMatching: () => void;
  onOpenFriends: () => void;
  onOpenChats: () => void;
  onOpenProfile: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartMatching,
  onOpenFriends,
  onOpenChats,
  onOpenProfile,
}) => {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] md:min-h-screen p-4 sm:p-8 max-w-lg mx-auto justify-between py-6">
      {/* Live Online Status Badge */}
      <div className="flex justify-center mb-2">
        <OnlineBadge />
      </div>

      {/* Main Hero & 3D Artwork */}
      <div className="flex flex-col items-center text-center my-auto py-4 space-y-6">
        {/* Central 3D Brand Emblem with Orbiting Male & Female Avatars */}
        <div className="relative flex items-center justify-center w-56 h-56 sm:w-64 sm:h-64 mx-auto">
          {/* Glowing ambient aura */}
          <div className="absolute w-48 h-48 rounded-full bg-gradient-to-tr from-[#5B1B66]/30 via-[#8B3FA3]/25 to-[#20C997]/25 blur-3xl -z-10 animate-pulse [animation-duration:3s]" />

          {/* Center NEXO App Card */}
          <div className="relative w-32 h-32 sm:w-36 sm:h-36 rounded-[36px] bg-white/95 dark:bg-[#18121C]/95 backdrop-blur-xl shadow-2xl border-2 border-purple-100 dark:border-purple-900/60 flex items-center justify-center p-6 z-10 transition-transform duration-300 hover:scale-105">
            <img src="/logo.png" alt="NEXO" className="w-full h-full object-contain drop-shadow-md" />
          </div>

          {/* Orbiting Diverse Male & Female Characters */}
          {/* Top Right: Female Avatar (F1) */}
          <div className="absolute -top-1 -right-1 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-lg animate-bounce [animation-duration:3.2s]">
            {renderAvatar('F1', 'w-full h-full')}
          </div>
          {/* Bottom Left: Male Avatar (M1) */}
          <div className="absolute -bottom-1 -left-1 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-lg animate-bounce [animation-duration:3.6s] [animation-delay:0.4s]">
            {renderAvatar('M1', 'w-full h-full')}
          </div>
          {/* Middle Left: Female Avatar (F2) */}
          <div className="absolute top-1/2 -left-4 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:4s] [animation-delay:0.8s]">
            {renderAvatar('F2', 'w-full h-full')}
          </div>
          {/* Middle Right: Male Avatar (M2) */}
          <div className="absolute top-1/2 -right-4 w-11 h-11 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3.4s] [animation-delay:1.2s]">
            {renderAvatar('M2', 'w-full h-full')}
          </div>
        </div>

        {/* Hero Headings */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#17131A] dark:text-white leading-tight">
            Good vibes. <br />
            <span className="bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#20C997] dark:from-[#FFFFFF] dark:via-[#C084FC] dark:to-[#20C997] bg-clip-text text-transparent">
              New people!
            </span>
          </h1>
          <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] max-w-xs mx-auto leading-relaxed">
            Meet someone new. Chat instantly without sharing personal info.
          </p>
        </div>

        {/* Primary and Secondary CTA Buttons */}
        <div className="w-full max-w-sm space-y-3 pt-1">
          <button
            type="button"
            id="start-random-chat-btn"
            onClick={onStartMatching}
            className="w-full py-4 px-6 rounded-nexo-btn font-extrabold text-sm sm:text-base tracking-wider bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#5B1B66] text-white hover:opacity-95 transition-all shadow-xl shadow-purple-950/25 flex items-center justify-center gap-2.5 btn-press group"
          >
            <Sparkles className="w-5 h-5 text-yellow-300 transition-transform group-hover:rotate-12" />
            <span>START RANDOM CHAT</span>
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onOpenFriends}
              className="py-3.5 px-4 rounded-nexo-btn font-bold text-xs sm:text-sm bg-white dark:bg-[#18121C] border border-purple-200/80 dark:border-purple-900/60 text-[#17131A] dark:text-white hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors flex items-center justify-center gap-2 btn-press shadow-sm"
            >
              <Users className="w-4 h-4 text-[#8B3FA3] dark:text-[#C084FC]" />
              <span>My Friends</span>
            </button>

            <button
              onClick={onOpenChats}
              className="py-3.5 px-4 rounded-nexo-btn font-bold text-xs sm:text-sm bg-white dark:bg-[#18121C] border border-purple-200/80 dark:border-purple-900/60 text-[#17131A] dark:text-white hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors flex items-center justify-center gap-2 btn-press shadow-sm"
            >
              <MessageSquare className="w-4 h-4 text-[#20C997]" />
              <span>Chats</span>
            </button>
          </div>
        </div>
      </div>

      {/* Community Avatars strip & Privacy Assurance (no bottom nav overlap) */}
      <div className="flex flex-col items-center text-center pt-4 pb-2">
        <p className="text-xs font-semibold text-[#74707A] dark:text-[#AAA3B0] mb-2.5">
          Your next conversation is waiting
        </p>
        <div className="flex items-center -space-x-2">
          {AVATAR_OPTIONS.slice(0, 7).map((avatar) => (
            <div
              key={avatar.id}
              className="w-8 h-8 rounded-full overflow-hidden border-2 border-white dark:border-[#0F0B12] shadow-sm hover:scale-110 transition-transform"
            >
              {avatar.render('w-full h-full')}
            </div>
          ))}
          <div className="w-8 h-8 rounded-full bg-purple-100 dark:bg-purple-900/60 border-2 border-white dark:border-[#0F0B12] flex items-center justify-center text-[10px] font-bold text-[#5B1B66] dark:text-[#EEDCF5]">
            +2k
          </div>
        </div>

        <div className="flex items-center gap-1.5 mt-3 text-[11px] text-[#74707A] dark:text-[#AAA3B0]">
          <Shield className="w-3.5 h-3.5 text-[#20C997]" />
          <span>100% Anonymous & Private</span>
        </div>
      </div>
    </div>
  );
};
