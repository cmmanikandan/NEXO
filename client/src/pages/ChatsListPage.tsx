import React, { useState, useEffect, useMemo } from 'react';
import { Friendship, PublicProfile, PersistentMessage } from '@shared/types';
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

  useEffect(() => {
    fetchConversations();
    fetchFriends();
    if (currentUser?.id) {
      const unsub = subscribeToFriends(currentUser.id);
      return () => unsub();
    }
  }, [fetchConversations, fetchFriends, subscribeToFriends, currentUser?.id]);

  useEffect(() => {
    if (!friends.length) return;
    const cleanups = friends.map((f) => watchFriendPresence(f.friendId));
    return () => {
      cleanups.forEach((cleanup) => cleanup && cleanup());
    };
  }, [friends, watchFriendPresence]);

  const chatListItems: ChatListItem[] = useMemo(() => {
    const map = new Map<string, ChatListItem>();

    friends.forEach((f) => {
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

    return Array.from(map.values()).sort((a, b) => b.latestActivityTime - a.latestActivityTime);
  }, [friends, conversations, friendPresenceMap, currentUser?.id, profileCache]);

  const filteredItems = useMemo(() => {
    if (!searchQuery.trim()) return chatListItems;
    const q = searchQuery.toLowerCase();
    return chatListItems.filter(
      (item) =>
        item.friend.displayName.toLowerCase().includes(q) ||
        (item.friend.interests && item.friend.interests.some((i) => i.toLowerCase().includes(q)))
    );
  }, [chatListItems, searchQuery]);

  const onlineFriends = useMemo(() => {
    return chatListItems.filter((item) => item.isOnline);
  }, [chatListItems]);

  const handleOpenChat = (item: ChatListItem) => {
    onOpenConversation(item.friendship);
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 select-none">
      {/* Header */}
      <div className="mb-4 safe-top">
        <div className="flex items-center justify-between mb-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-[#F5F5F5] flex items-center gap-2 font-sans">
            <span>Chats</span>
            {chatListItems.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] font-bold">
                {chatListItems.length}
              </span>
            )}
          </h1>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] border border-[#FFE3DB] dark:border-[#2A2A2D] text-[11px] text-[#FF5A36]">
            <Clock className="w-3 h-3" />
            <span>24h Auto-Delete</span>
          </div>
        </div>
        <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
          Permanent friends · Messages automatically expire after 24 hours
        </p>
      </div>

      {/* Online Friends Carousel */}
      {chatListItems.length > 0 && (
        <div className="mb-5 overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-3.5 pb-1">
            {/* Start Random Chat Quick Action */}
            <div
              onClick={onStartRandomChat}
              className="flex flex-col items-center gap-1.5 cursor-pointer shrink-0 group"
            >
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-[#FF5A36] flex items-center justify-center bg-[#FFF0EB]/60 dark:bg-[#19191B] group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5 text-[#FF5A36]" />
              </div>
              <span className="text-[11px] font-semibold text-[#FF5A36] truncate max-w-[64px]">
                New Match
              </span>
            </div>

            {/* List of Friends */}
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
                        ? 'bg-gradient-to-tr from-[#22C55E] to-[#FF5A36] shadow-xs'
                        : 'border-2 border-[#EDE7E3] dark:border-[#2A2A2D]'
                    }`}
                  >
                    <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-[#19191B]">
                      {renderAvatar(item.friend.avatarUrl, 'w-full h-full')}
                    </div>
                  </div>
                  {item.isOnline && (
                    <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-[#22C55E] border-2 border-white dark:border-[#0F0F10]" />
                  )}
                </div>
                <span className="text-[11px] font-medium text-[#171717] dark:text-[#F5F5F5] truncate max-w-[64px]">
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
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A1A1AA]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search conversations..."
            className="w-full pl-10 pr-4 py-2.5 rounded-r-input bg-[#FFFAF8] dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm text-[#171717] dark:text-[#F5F5F5] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
          />
        </div>
      )}

      {/* Conversations List */}
      <div className="space-y-2.5">
        {filteredItems.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={searchQuery ? 'No matching conversations' : 'No conversations yet'}
            description={
              searchQuery
                ? 'Try searching with a different term.'
                : 'Start a conversation with someone new.'
            }
            actionText={!searchQuery ? 'Find Someone' : undefined}
            onAction={onStartRandomChat}
          />
        ) : (
          filteredItems.map((item) => (
            <div
              key={item.friendId}
              onClick={() => handleOpenChat(item)}
              className="flex items-center justify-between p-3.5 sm:p-4 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs hover:border-[#FF5A36]/30 transition-all cursor-pointer btn-press"
            >
              {/* Left: Avatar with live Online Indicator */}
              <div className="flex items-center gap-3.5 flex-1 min-w-0">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#EDE7E3] dark:border-[#2A2A2D] shrink-0">
                  {renderAvatar(item.friend.avatarUrl, 'w-full h-full')}
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white dark:border-[#19191B] ${
                      item.isOnline ? 'bg-[#22C55E]' : 'bg-gray-400'
                    }`}
                  />
                </div>

                {/* Center: Name & Last Message */}
                <div className="min-w-0 flex-1 pr-2">
                  <div className="flex items-center justify-between mb-0.5">
                    <h3 className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5] truncate">
                      {item.friend.displayName}
                    </h3>
                    <span className="text-[10.5px] text-[#A1A1AA] shrink-0 ml-2">
                      {formatTime(item.updatedAt)}
                    </span>
                  </div>

                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA] truncate">
                    {item.lastMessage ? (
                      item.lastMessage.senderId === currentUser?.id ? (
                        <span>You: {item.lastMessage.content}</span>
                      ) : (
                        <span>{item.lastMessage.content}</span>
                      )
                    ) : (
                      <span className="italic text-gray-400 dark:text-gray-500">
                        Connected. Tap to say hello!
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Right: Unread Count Badge */}
              {item.unreadCount > 0 && (
                <div className="shrink-0 ml-2 min-w-5 h-5 px-1.5 rounded-full bg-[#FF5A36] text-white text-[10.5px] font-bold flex items-center justify-center shadow-xs">
                  {item.unreadCount}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ChatsListPage;
