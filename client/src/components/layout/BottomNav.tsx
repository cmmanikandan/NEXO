import React from 'react';
import { Home, Users, MessageSquare, User } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useFriendsStore } from '../../store/useFriendsStore';

export type TabType = 'home' | 'friends' | 'chats' | 'profile';

interface BottomNavProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
  hideNav?: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ currentTab, onTabChange, hideNav }) => {
  const requests = useFriendsStore((state) => state.requests);
  const conversations = useFriendsStore((state) => state.conversations);

  const totalUnreadChats = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
  const pendingRequestsCount = requests.length;

  if (hideNav) return null;

  const navItems = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'friends' as TabType, label: 'Friends', icon: Users, badge: pendingRequestsCount },
    { id: 'chats' as TabType, label: 'Chats', icon: MessageSquare, badge: totalUnreadChats },
    { id: 'profile' as TabType, label: 'Profile', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#19191B]/95 backdrop-blur-md border-t border-[#EDE7E3] dark:border-[#2A2A2D] safe-bottom">
      <div className="flex items-center justify-around h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={cn(
                'relative flex flex-col items-center justify-center min-w-[64px] min-h-[48px] py-1 transition-all btn-press rounded-xl',
                isActive
                  ? 'text-[#FF5A36] font-bold'
                  : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-[#F5F5F5]'
              )}
            >
              <div className="relative">
                <Icon className={cn('w-5 h-5 transition-transform', isActive && 'scale-110 stroke-[2.4] text-[#FF5A36]')} />
                {item.badge && item.badge > 0 ? (
                  <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center shadow-xs">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                ) : null}
              </div>
              <span className="text-[11px] mt-1 tracking-tight">{item.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-[#FF5A36]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
