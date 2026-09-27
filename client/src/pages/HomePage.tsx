import React from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { OnlineBadge } from '../components/common/OnlineBadge';
import { AVATAR_OPTIONS, renderAvatar } from '../lib/avatars';
import { MessageSquare, Users, Sparkles, Shield, Bell } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

interface HomePageProps {
  onStartMatching: () => void;
  onOpenFriends: () => void;
  onOpenNotifications: () => void;
  onOpenProfile: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartMatching,
  onOpenFriends,
  onOpenNotifications,
  onOpenProfile,
}) => {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] md:min-h-screen p-4 sm:p-8 max-w-xl mx-auto justify-between pb-24 md:pb-8">
      {/* Mobile Top Header */}
      <header className="flex items-center justify-between py-2 md:hidden">
        <NexoLogo size="sm" />
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNotifications}
            className="p-2 rounded-2xl hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
          </button>
          {user && (
            <button
              onClick={onOpenProfile}
              className="w-9 h-9 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shadow-sm"
            >
              {renderAvatar(user.avatarUrl, 'w-full h-full')}
            </button>
          )}
        </div>
      </header>

      {/* Online Status Pill */}
      <div className="flex justify-center my-3 md:mt-2">
        <OnlineBadge />
      </div>

      {/* Hero Section */}
      <div className="flex flex-col items-center text-center my-auto py-6 space-y-6">
        {/* Tasteful Vector Brand Artwork */}
        <div className="relative flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60 mx-auto">
          {/* Subtle glowing background orbs */}
          <div className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-[#5B1B66]/20 to-[#8B3FA3]/20 dark:from-[#5B1B66]/40 dark:to-[#C084FC]/30 blur-2xl -z-10" />

          {/* Central NEXO Logo Badge */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[32px] bg-white dark:bg-[#18121C] shadow-2xl border-2 border-purple-100 dark:border-purple-900/60 flex items-center justify-center p-5">
            <img src="/logo.png" alt="NEXO" className="w-full h-full object-contain" />
          </div>

          {/* Orbiting Avatar Circles */}
          <div className="absolute -top-1 -right-1 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3s]">
            {renderAvatar('avatar-1', 'w-full h-full')}
          </div>
          <div className="absolute -bottom-1 -left-1 w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3.6s] [animation-delay:0.5s]">
            {renderAvatar('avatar-2', 'w-full h-full')}
          </div>
          <div className="absolute top-1/2 -left-4 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:4s] [animation-delay:1s]">
            {renderAvatar('avatar-4', 'w-full h-full')}
          </div>
          <div className="absolute top-1/2 -right-4 w-10 h-10 rounded-full overflow-hidden border-2 border-white dark:border-[#18121C] shadow-md animate-bounce [animation-duration:3.2s] [animation-delay:1.5s]">
            {renderAvatar('avatar-6', 'w-full h-full')}
          </div>
        </div>

        {/* Hero Headings */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#17131A] dark:text-white">
            Good vibes. <br />
            <span className="text-[#8B3FA3] dark:text-[#C084FC]">New people!</span>
          </h1>
          <p className="text-base text-[#74707A] dark:text-[#AAA3B0] max-w-sm mx-auto leading-relaxed">
            Meet someone new. Chat instantly without sharing personal info.
          </p>
        </div>

        {/* Primary and Secondary CTA Buttons */}
        <div className="w-full max-w-sm space-y-3 pt-2">
          <button
            onClick={onStartMatching}
            className="w-full py-4 px-6 rounded-nexo-btn font-bold text-base bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-xl shadow-purple-950/20 flex items-center justify-center gap-2.5 btn-press group"
          >
            <Sparkles className="w-5 h-5 text-yellow-300 transition-transform group-hover:rotate-12" />
            <span>START RANDOM CHAT</span>
          </button>

          <button
            onClick={onOpenFriends}
            className="w-full py-3.5 px-6 rounded-nexo-btn font-semibold text-sm bg-white dark:bg-[#18121C] border border-purple-200/80 dark:border-purple-900/60 text-[#17131A] dark:text-white hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors flex items-center justify-center gap-2 btn-press shadow-sm"
          >
            <Users className="w-4 h-4 text-[#8B3FA3] dark:text-[#C084FC]" />
            <span>My Friends</span>
          </button>
        </div>
      </div>

      {/* Community Avatars strip */}
      <div className="flex flex-col items-center text-center mt-2">
        <p className="text-xs font-semibold text-[#74707A] dark:text-[#AAA3B0] mb-2.5">
          Your next conversation is waiting
        </p>
        <div className="flex items-center -space-x-2">
          {AVATAR_OPTIONS.slice(0, 6).map((avatar) => (
            <div
              key={avatar.id}
              className="w-8 h-8 rounded-full overflow-hidden border-2 border-white dark:border-[#0F0B12] shadow-sm hover:scale-110 transition-transform cursor-pointer"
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
