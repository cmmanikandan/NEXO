import React from 'react';
import { NexoLogo } from '../common/NexoLogo';
import { Bell, MessageSquare, Users } from 'lucide-react';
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
  const requests = useFriendsStore((state) => state.requests);
  const conversations = useFriendsStore((state) => state.conversations);
  const notifications = useFriendsStore((state) => state.notifications);

  const totalUnreadChats = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="flex md:hidden items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#18121C]/95 backdrop-blur-xl border-b border-purple-100/70 dark:border-purple-950/60 sticky top-0 z-30 safe-top">
      {/* Brand Logo */}
      <button onClick={() => onTabChange('home')} className="btn-press">
        <NexoLogo size="sm" />
      </button>

      {/* Quick Nav Badges */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Friends Shortcut */}
        <button
          onClick={() => onTabChange('friends')}
          className={`relative p-2 rounded-xl transition-all btn-press ${
            currentTab === 'friends'
              ? 'bg-[#5B1B66] text-white shadow-sm'
              : 'text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-100/60 dark:hover:bg-purple-950/40'
          }`}
          title="Friends"
        >
          <Users className="w-5 h-5" />
          {requests.length > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center shadow-sm">
              {requests.length}
            </span>
          )}
        </button>

        {/* Chats Shortcut */}
        <button
          onClick={() => onTabChange('chats')}
          className={`relative p-2 rounded-xl transition-all btn-press ${
            currentTab === 'chats'
              ? 'bg-[#5B1B66] text-white shadow-sm'
              : 'text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-100/60 dark:hover:bg-purple-950/40'
          }`}
          title="Chats"
        >
          <MessageSquare className="w-5 h-5" />
          {totalUnreadChats > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-[#5B1B66] dark:bg-[#C084FC] text-[10px] font-bold text-white flex items-center justify-center shadow-sm">
              {totalUnreadChats}
            </span>
          )}
        </button>

        {/* Notifications */}
        <button
          onClick={onOpenNotifications}
          className="relative p-2 rounded-xl text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-100/60 dark:hover:bg-purple-950/40 transition-colors btn-press"
          title="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifs > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#EF4444] ring-2 ring-white dark:ring-[#18121C]" />
          )}
        </button>

        {/* User Profile avatar */}
        {user && (
          <button
            onClick={() => onTabChange('profile')}
            className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform btn-press ${
              currentTab === 'profile'
                ? 'border-[#8B3FA3] dark:border-[#C084FC] scale-105'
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
