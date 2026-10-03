import React from 'react';
import { RConnectLogo } from '../common/RConnectLogo';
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
    <header className="flex md:hidden items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#19191B]/95 backdrop-blur-md border-b border-[#EDE7E3] dark:border-[#2A2A2D] sticky top-0 z-30 safe-top">
      {/* Brand Logo */}
      <button onClick={() => onTabChange('home')} className="btn-press" aria-label="Go to Home">
        <RConnectLogo size="sm" showWordmark={true} />
      </button>

      {/* Top Right: Profile Avatar */}
      <div className="flex items-center gap-2">
        {user && (
          <button
            onClick={() => onTabChange('profile')}
            className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform btn-press ${
              currentTab === 'profile'
                ? 'border-[#FF5A36] scale-105 shadow-xs'
                : 'border-[#EDE7E3] dark:border-[#2A2A2D]'
            }`}
            title="My Profile"
            aria-label="My Profile"
          >
            {renderAvatar(user.avatarUrl, 'w-full h-full')}
          </button>
        )}
      </div>
    </header>
  );
};

export default TopMobileHeader;
