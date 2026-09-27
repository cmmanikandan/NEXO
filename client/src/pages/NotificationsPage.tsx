import React, { useEffect } from 'react';
import { ArrowLeft, Bell, UserPlus, CheckCircle, MessageSquare, Zap } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { EmptyState } from '../components/common/EmptyState';
import { formatTime } from '../lib/utils';
import { NexoNotification } from '@shared/types';

interface NotificationsPageProps {
  onBack: () => void;
  onOpenFriends: () => void;
  onOpenChats: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  onBack,
  onOpenFriends,
  onOpenChats,
}) => {
  const { notifications, fetchNotifications, markNotificationRead } = useFriendsStore();

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const getIcon = (type: NexoNotification['type']) => {
    switch (type) {
      case 'friend_request':
        return <UserPlus className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'friend_accepted':
        return <CheckCircle className="w-5 h-5 text-emerald-500" />;
      case 'friend_message':
        return <MessageSquare className="w-5 h-5 text-blue-500" />;
      case 'match_found':
        return <Zap className="w-5 h-5 text-amber-500" />;
      default:
        return <Bell className="w-5 h-5 text-purple-600" />;
    }
  };

  const handleNotificationClick = (notif: NexoNotification) => {
    markNotificationRead(notif.id);
    if (notif.type === 'friend_request' || notif.type === 'friend_accepted') {
      onOpenFriends();
    } else if (notif.type === 'friend_message') {
      onOpenChats();
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#17131A] dark:text-white">
          Notifications
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-2.5">
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="You will be notified when someone sends you a friend request or messages you."
          />
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => handleNotificationClick(notif)}
              className={`flex items-start gap-3.5 p-4 rounded-nexo-card border transition-all cursor-pointer btn-press ${
                notif.isRead
                  ? 'bg-white dark:bg-[#18121C] border-purple-100/60 dark:border-purple-950/40 opacity-80'
                  : 'bg-purple-50/70 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800 shadow-sm'
              }`}
            >
              <div className="p-2 rounded-2xl bg-white dark:bg-[#18121C] border border-purple-100 dark:border-purple-900 shadow-sm shrink-0">
                {getIcon(notif.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-0.5">
                  <h4 className="text-sm font-bold text-[#17131A] dark:text-white truncate">
                    {notif.title}
                  </h4>
                  <span className="text-[10px] text-gray-400 shrink-0 ml-2">
                    {formatTime(notif.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] line-clamp-2 leading-relaxed">
                  {notif.message}
                </p>
              </div>

              {!notif.isRead && (
                <span className="w-2 h-2 rounded-full bg-[#8B3FA3] shrink-0 self-center" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
