import React, { useEffect, useState } from 'react';
import { ArrowLeft, Bell, UserPlus, CheckCircle, MessageSquare, Zap, BellRing, Sparkles } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { EmptyState } from '../components/common/EmptyState';
import { formatTime } from '../lib/utils';
import { NexoNotification } from '@shared/types';
import { requestNotificationPermission, getNotificationPermission, isNotificationSupported } from '../lib/notifications';

interface NotificationsPageProps {
  onBack: () => void;
  onOpenFriends?: () => void;
  onOpenChats?: () => void;
}

export const NotificationsPage: React.FC<NotificationsPageProps> = ({
  onBack,
  onOpenFriends,
  onOpenChats,
}) => {
  const { notifications, fetchNotifications, markNotificationRead } = useFriendsStore();
  const [permission, setPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    fetchNotifications();
    if (isNotificationSupported()) {
      setPermission(getNotificationPermission());
    }
  }, [fetchNotifications]);

  const handleEnablePush = async () => {
    const res = await requestNotificationPermission();
    setPermission(res);
  };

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
    if ((notif.type === 'friend_request' || notif.type === 'friend_accepted') && onOpenFriends) {
      onOpenFriends();
    } else if (notif.type === 'friend_message' && onOpenChats) {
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

      {/* Push Notification Enable Banner */}
      {permission !== 'granted' && isNotificationSupported() && (
        <div className="mb-4 p-4 rounded-nexo-card bg-gradient-to-r from-purple-900/10 via-purple-600/10 to-[#20C997]/10 dark:from-purple-950/40 dark:to-teal-950/30 border border-purple-200/80 dark:border-purple-800/60 shadow-sm flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#5B1B66] text-white flex items-center justify-center shrink-0 shadow-md shadow-purple-950/20">
              <BellRing className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17131A] dark:text-white flex items-center gap-1.5">
                Enable Push Alerts
                <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              </h3>
              <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
                Get instant alerts for messages, friend requests & matches.
              </p>
            </div>
          </div>
          <button
            onClick={handleEnablePush}
            className="px-3.5 py-1.5 rounded-full bg-[#5B1B66] dark:bg-[#8B3FA3] text-white text-xs font-bold shrink-0 hover:opacity-90 transition-opacity btn-press shadow-sm"
          >
            Allow
          </button>
        </div>
      )}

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
