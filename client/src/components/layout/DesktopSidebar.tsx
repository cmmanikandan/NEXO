import React from 'react';
import { Home, User, Moon, Sun } from 'lucide-react';
import { cn } from '../../lib/utils';
import { RConnectLogo } from '../common/RConnectLogo';
import { renderAvatar } from '../../lib/avatars';
import { useAuthStore } from '../../store/useAuthStore';
import { useThemeStore } from '../../store/useThemeStore';

export type TabType = 'home' | 'profile';

interface DesktopSidebarProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const DesktopSidebar: React.FC<DesktopSidebarProps> = ({
  currentTab,
  onTabChange,
}) => {
  const user = useAuthStore((state) => state.user);
  const { resolvedTheme, toggleTheme } = useThemeStore();

  const navItems: { id: TabType; label: string; icon: any; badge?: number }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 lg:w-72 h-screen sticky top-0 border-r border-[#EDE7E3] dark:border-[#2A2A2D] bg-white dark:bg-[#19191B] p-5 justify-between shrink-0">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-8 px-2">
          <RConnectLogo size="md" showWordmark={true} />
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
                  'w-full flex items-center justify-between px-4 py-3 rounded-r-btn font-semibold text-sm transition-all btn-press text-left',
                  isActive
                    ? 'bg-[#FF5A36] text-white shadow-xs'
                    : 'text-[#737373] dark:text-[#A1A1AA] hover:bg-[#FFF0EB] dark:hover:bg-[#222225] hover:text-[#FF5A36] dark:hover:text-[#F5F5F5]'
                )}
              >
                <div className="flex items-center gap-3">
                  <Icon className={cn('w-5 h-5', isActive ? 'stroke-[2.4]' : 'stroke-[1.9]')} />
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
      <div className="space-y-3 pt-4 border-t border-[#EDE7E3] dark:border-[#2A2A2D]">
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA]">Theme</span>
          <button
            onClick={toggleTheme}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] dark:text-[#F5F5F5] hover:opacity-90 transition-opacity"
          >
            {resolvedTheme === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span className="capitalize">{resolvedTheme}</span>
          </button>
        </div>

        {user && (
          <button
            onClick={() => onTabChange('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#FFF0EB] dark:hover:bg-[#222225] transition-colors text-left"
          >
            <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#EDE7E3] dark:border-[#2A2A2D]">
              {renderAvatar(user.avatarUrl, 'w-full h-full')}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] truncate">{user.displayName}</p>
              <p className="text-xs text-[#22C55E] font-medium flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22C55E] inline-block" />
                Online
              </p>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
};

export default DesktopSidebar;
