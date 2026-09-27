import React from 'react';
import { NexoLogo } from '../common/NexoLogo';
import { Bell } from 'lucide-react';
import { renderAvatar } from '../../lib/avatars';
import { useAuthStore } from '../../store/useAuthStore';
import { useFriendsStore } from '../../store/useFriendsStore';
import { TabType } from './DesktopSidebar';

interface TopMobileHeaderProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  onOpenNotifications: () => void;
}

export const TopMobileHeader: React.FC<TopMobileHeaderProps> = ({
  currentTab,
  onTabChange,
  onOpenNotifications,
}) => {
  const user = useAuthStore((state) => state.user);
  const notifications = useFriendsStore((state) => state.notifications);
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="flex md:hidden items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#18121C]/95 backdrop-blur-xl border-b border-purple-100/70 dark:border-purple-950/60 sticky top-0 z-30 safe-top">
      {/* Brand Logo */}
      <button onClick={() => onTabChange('home')} className="btn-press">
        <NexoLogo size="sm" />
      </button>

      {/* Top Right: Notifications & Profile Avatar */}
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2.5 rounded-full text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-100/60 dark:hover:bg-purple-950/40 transition-colors btn-press"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifs > 0 && (
            <span className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-[#EF4444] ring-2 ring-white dark:ring-[#18121C]" />
          )}
        </button>

        {/* User Profile Avatar */}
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
