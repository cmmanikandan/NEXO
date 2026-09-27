import React from 'react';
import { Home, Users, MessageSquare, User, Bell, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/utils';
import { NexoLogo } from '../common/NexoLogo';
import { renderAvatar } from '../../lib/avatars';
import { useAuthStore } from '../../store/useAuthStore';
import { useFriendsStore } from '../../store/useFriendsStore';
import { useThemeStore } from '../../store/useThemeStore';
export type TabType = 'home' | 'friends' | 'chats' | 'profile';

interface DesktopSidebarProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  onOpenNotifications: () => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  currentTab,
  onTabChange,
  onOpenNotifications,
}) => {
  const user = useAuthStore((state) => state.user);
  const requests = useFriendsStore((state) => state.requests);
  const conversations = useFriendsStore((state) => state.conversations);
  const notifications = useFriendsStore((state) => state.notifications);
  const { resolvedTheme, toggleTheme } = useThemeStore();

  const totalUnreadChats = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const navItems = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'friends' as TabType, label: 'Friends', icon: Users, badge: requests.length },
    { id: 'chats' as TabType, label: 'Chats', icon: MessageSquare, badge: totalUnreadChats },
    { id: 'profile' as TabType, label: 'Profile', icon: User },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 h-screen sticky top-0 border-r border-purple-100/70 dark:border-purple-950/60 bg-white/70 dark:bg-[#18121C]/60 backdrop-blur-xl p-5 justify-between shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-8 px-2">
          <NexoLogo size="md" />
          <button
            onClick={onOpenNotifications}
            className="relative p-2 rounded-2xl hover:bg-purple-100/60 dark:hover:bg-purple-900/30 text-[#74707A] dark:text-[#AAA3B0] transition-colors btn-press"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifs > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
            )}
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-4 py-3 rounded-2xl font-medium text-sm transition-all btn-press text-left',
                  isActive
                    ? 'bg-[#5B1B66] text-white shadow-md shadow-purple-950/10'
                    : 'text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#5B1B66] dark:hover:text-white'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn('w-5 h-5', isActive ? 'stroke-[2.5]' : 'stroke-[1.8]')} />
                  <span>{item.label}</span>
                </div>
                {item.badge && item.badge > 0 ? (
                  <span
                    className={cn(
                      'px-2 py-0.5 rounded-full text-xs font-bold',
                      isActive ? 'bg-white/20 text-white' : 'bg-[#EF4444] text-white'
                    )}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / User Profile & Theme switch */}
      <div className="space-y-3 pt-4 border-t border-purple-100/60 dark:border-purple-950/40">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-semibold text-[#74707A] dark:text-[#AAA3B0]">Theme</span>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] hover:opacity-80 transition-opacity"
          >
            {resolvedTheme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span className="capitalize">{resolvedTheme}</span>
          </button>
        </div>

        {user && (
          <button
            onClick={() => onTabChange('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-2xl hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-purple-200 dark:border-purple-800">
              {renderAvatar(user.avatarUrl, 'w-full h-full')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#17131A] dark:text-white truncate">{user.displayName}</p>
              <p className="text-xs text-[#20C997] font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#20C997] inline-block" />
                Online
              </p>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
};
