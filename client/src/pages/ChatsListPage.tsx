import React, { useState, useEffect, useMemo } from 'react';
import { Conversation, Friendship, PublicProfile, PersistentMessage } from '@shared/types';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';
import { MessageSquare, Search, Clock, Sparkles } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { useAuthStore } from '../store/useAuthStore';
import { useProfileCache } from '../store/useProfileCache';
import { formatTime } from '../lib/utils';

interface ChatsListPageProps {
  onOpenConversation: (friendship: Friendship) => void;
  onStartRandomChat: () => void;
}

interface ChatListItem {
  friendId: string;
  friend: PublicProfile;
  friendship: Friendship;
  lastMessage?: PersistentMessage;
  unreadCount: number;
  updatedAt: string;
  latestActivityTime: number;
  isOnline: boolean;
  lastSeen?: number;
}

export const ChatsListPage: React.FC<ChatsListPageProps> = ({
  onOpenConversation,
  onStartRandomChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const currentUser = useAuthStore((state) => state.user);
  const profileCache = useProfileCache((state) => state.profiles);
  const {
    conversations,
    friends,
    friendPresenceMap,
    fetchConversations,
    fetchFriends,
    subscribeToFriends,
    watchFriendPresence,
  } = useFriendsStore();

  // 1. Initial fetches & subscriptions
  useEffect(() => {
    fetchConversations();
    fetchFriends();
    if (currentUser?.id) {
      const unsub = subscribeToFriends(currentUser.id);
      return () => unsub();
    }
  }, [fetchConversations, fetchFriends, subscribeToFriends, currentUser?.id]);

  // 2. Watch presence for all friends so online / last-seen is live
  useEffect(() => {
    if (!friends.length) return;
    const cleanups = friends.map((f) => watchFriendPresence(f.friendId));
    return () => {
      cleanups.forEach((cleanup) => cleanup && cleanup());
    };
  }, [friends, watchFriendPresence]);

  // 3. Merge friends and conversations into a unified list
  // Rule: Every accepted friend has a conversation row
  const chatListItems: ChatListItem[] = useMemo(() => {
    const map = new Map<string, ChatListItem>();

    // First: populate from all accepted friends
    friends.forEach((f) => {
      // Resolve latest profile from cache so renames are reflected immediately
      const liveProfile = profileCache[f.friendId] || f.friend;
      const presence = friendPresenceMap[f.friendId];
      const isOnline = presence?.isOnline ?? (f.isOnline ?? false);
      const lastSeen = presence?.lastSeen;

      const createdTime = new Date(f.createdAt).getTime() || 0;
      const lastMsgTime = f.lastMessage ? new Date(f.lastMessage.createdAt).getTime() : 0;
      const latestActivityTime = Math.max(createdTime, lastMsgTime);

      map.set(f.friendId, {
        friendId: f.friendId,
        friend: liveProfile,
        friendship: f,
        lastMessage: f.lastMessage,
        unreadCount: f.unreadCount || 0,
        updatedAt: f.lastMessage?.createdAt || f.createdAt,
        latestActivityTime,
        isOnline,
        lastSeen,
      });
    });

    // Second: overlay conversations data (last message, timestamps, unread counts)
    conversations.forEach((c) => {
      const existing = map.get(c.friend.id);
      const presence = friendPresenceMap[c.friend.id];
      const isOnline = presence?.isOnline ?? existing?.isOnline ?? false;
      const lastSeen = presence?.lastSeen ?? existing?.lastSeen;

      const friendshipObj: Friendship = existing?.friendship || {
        id: `f_${c.friend.id}`,
        userId: currentUser?.id || '',
        friendId: c.friend.id,
        friend: c.friend,
        status: 'active',
        createdAt: c.updatedAt,
      };

      const lastMsg = c.lastMessage || existing?.lastMessage;
      const convTime = new Date(c.updatedAt).getTime() || 0;
      const lastMsgTime = lastMsg ? new Date(lastMsg.createdAt).getTime() : 0;
      const latestActivityTime = Math.max(convTime, lastMsgTime, existing?.latestActivityTime || 0);

      map.set(c.friend.id, {
        friendId: c.friend.id,
        friend: profileCache[c.friend.id] || c.friend,
        friendship: friendshipObj,
        lastMessage: lastMsg,
        unreadCount: c.unreadCount || existing?.unreadCount || 0,
        updatedAt: lastMsg?.createdAt || c.updatedAt || existing?.updatedAt || new Date().toISOString(),
        latestActivityTime,
        isOnline,
        lastSeen,
      });
    });

    // Sort: By latest conversation activity (most recently active first)
    return Array.from(map.values()).sort((a, b) => b.latestActivityTime - a.latestActivityTime);
  }, [friends, conversations, friendPresenceMap, currentUser?.id]);

  // 4. Search filter
  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return chatListItems;
    const q = searchQuery.toLowerCase();
    return chatListItems.filter(
      (item) =>
        item.friend.displayName.toLowerCase().includes(q) ||
        (item.friend.interests && item.friend.interests.some((i) => i.toLowerCase().includes(q)))
    );
  }, [chatListItems, searchQuery]);

  // Online friends for top carousel
  const onlineFriends = useMemo(() => {
    return chatListItems.filter((item) => item.isOnline);
  }, [chatListItems]);

  const handleOpenChat = (item: ChatListItem) => {
    onOpenConversation(item.friendship);
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="mb-4 safe-top">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17131A] dark:text-white flex items-center gap-2">
            <span>Chats</span>
            {chatListItems.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-[#5B1B66] dark:text-[#EEDCF5] font-semibold">
                {chatListItems.length}
              </span>
            )}
          </h1>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 border border-purple-200/50 dark:border-purple-900/40 text-[11px] text-[#5B1B66] dark:text-[#C084FC]">
            <Clock className="w-3 h-3" />
            <span>24h Auto-Delete</span>
          </div>
        </div>
        <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
          Permanent friends · Messages automatically disappear after 24 hours
        </p>
      </div>

      {/* Online Friends Bubble Story Tray (when friends are online or available) */}
      {chatListItems.length > 0 && (
        <div className="mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-3.5 pb-1">
            {/* Start Random Chat Quick Action */}
            <div
              onClick={onStartRandomChat}
              className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
            >
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#8B3FA3] dark:border-[#C084FC] flex items-center justify-center bg-purple-50/50 dark:bg-purple-950/30 group-hover:scale-105 transition-transform">
                <Sparkles className="w-6 h-6 text-[#8B3FA3] dark:text-[#C084FC]" />
              </div>
              <span className="text-[11px] font-semibold text-[#5B1B66] dark:text-[#EEDCF5] truncate max-w-[64px]">
                New Match
              </span>
            </div>

            {/* List of Friends Carousel */}
            {(onlineFriends.length > 0 ? onlineFriends : chatListItems.slice(0, 8)).map((item) => (
              <div
                key={item.friendId}
                onClick={() => handleOpenChat(item)}
                className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
              >
                <div className="relative">
                  <div
                    className={`w-14 h-14 rounded-full p-0.5 transition-transform group-hover:scale-105 ${
                      item.isOnline
                        ? 'bg-gradient-to-tr from-[#20C997] to-[#8B3FA3] shadow-md shadow-emerald-500/20'
                        : 'border-2 border-purple-200 dark:border-purple-800'
                    }`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-[#18121C]">
                      {renderAvatar(item.friend.avatarUrl, 'w-full h-full')}
                    </div>
                  </div>
                  {item.isOnline && (
                    <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#20C997] border-2 border-white dark:border-[#0F0B12]" />
                  )}
                </div>
                <span className="text-[11px] font-medium text-[#17131A] dark:text-[#EEDCF5] truncate max-w-[64px]">
                  {item.friend.displayName.split(' ')[0]}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search Field */}
      {chatListItems.length > 0 && (
        <div className="relative mb-5">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-sm text-[#17131A] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8B3FA3]"
          />
        </div>
      )}

      {/* Conversations List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={searchQuery ? 'No matching conversations' : 'No conversations yet.'}
            description={
              searchQuery
                ? 'Try a different search term.'
                : 'Start a random chat, meet someone, and become friends.'
            }
            actionText={!searchQuery ? 'START RANDOM CHAT' : undefined}
            onAction={onStartRandomChat}
          />
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.friendId}
              onClick={() => handleOpenChat(item)}
              className="flex items-center justify-between p-3.5 sm:p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/70 dark:border-purple-950/60 shadow-xs hover:shadow-md transition-all cursor-pointer btn-press"
            >
              {/* Left: Avatar with live Online Indicator */}
              <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shrink-0">
                  {renderAvatar(item.friend.avatarUrl, 'w-full h-full')}
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#18121C] ${
                      item.isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
                    }`}
                  />
                </div>

                {/* Middle: Display Name + Latest message preview or "Start a conversation" */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="text-sm font-bold text-[#17131A] dark:text-white truncate">
                        {item.friend.displayName}
                      </h3>
                      {item.isOnline && (
                        <span className="text-[10px] font-semibold text-[#20C997] shrink-0">
                          ● Online
                        </span>
                      )}
                    </div>
                    <span className="text-[10px] text-[#74707A] dark:text-[#AAA3B0] shrink-0 ml-2">
                      {formatTime(item.updatedAt)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] truncate flex-1 pr-2">
                      {item.lastMessage ? (
                        item.lastMessage.content
                      ) : (
                        <span className="text-purple-600 dark:text-purple-400 font-medium">
                          Start a conversation
                        </span>
                      )}
                    </p>

                    <div className="flex items-center gap-1 shrink-0">
                      <Clock className="w-2.5 h-2.5 text-purple-400/80 dark:text-purple-500/80" />
                      <span className="text-[9.5px] text-purple-400/80 dark:text-purple-500/80">
                        24h
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Unread Counter or Message Action */}
              <div className="shrink-0 flex items-center gap-2">
                {item.unreadCount > 0 ? (
                  <span className="w-5 h-5 rounded-full bg-[#8B3FA3] text-white text-[11px] font-bold flex items-center justify-center shrink-0 shadow-xs">
                    {item.unreadCount}
                  </span>
                ) : (
                  <div className="w-8 h-8 rounded-full bg-purple-50 dark:bg-purple-950/40 flex items-center justify-center text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-[#5B1B66] hover:text-white transition-colors">
                    <MessageSquare className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
