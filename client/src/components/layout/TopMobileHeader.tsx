import React from 'react';
import { NexoLogo } from '../common/NexoLogo';
import { renderAvatar } from '../../lib/avatars';
import { useAuthStore } from '../../store/useAuthStore';
import { TabType } from './DesktopSidebar';

interface TopMobileHeaderProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const TopMobileHeader: React.FC<TopMobileHeaderProps> = ({
  currentTab,
  onTabChange,
}) => {
  const user = useAuthStore((state) => state.user);

  return (
    <header className="flex md:hidden items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#18121C]/95 backdrop-blur-xl border-b border-purple-100/70 dark:border-purple-950/60 sticky top-0 z-30 safe-top">
      {/* Brand Logo */}
      <button onClick={() => onTabChange('home')} className="btn-press">
        <NexoLogo size="sm" />
      </button>

      {/* Top Right: Profile Avatar */}
      <div className="flex items-center gap-2">
        {user && (
          <button
            onClick={() => onTabChange('profile')}
            className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-transform btn-press ${
              currentTab === 'profile'
                ? 'border-[#8B3FA3] dark:border-[#C084FC] scale-105 shadow-md'
                : 'border-purple-200 dark:border-purple-800'
            }`}
            title="My Profile"
          >
            {renderAvatar(user.avatarUrl, 'w-full h-full')}
          </button>
        )}
      </div>
    </header>
  );
};
