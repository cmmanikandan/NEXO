import React, { useState, useEffect } from 'react';
import { Conversation, Friendship } from '@shared/types';
import { renderAvatar } from '../lib/avatars';
import { EmptyState } from '../components/common/EmptyState';
import { MessageSquare, Search } from 'lucide-react';
import { useFriendsStore } from '../store/useFriendsStore';
import { formatTime } from '../lib/utils';

interface ChatsListPageProps {
  onOpenConversation: (friendship: Friendship) => void;
  onStartRandomChat: () => void;
}

export const ChatsListPage: React.FC<ChatsListPageProps> = ({
  onOpenConversation,
  onStartRandomChat,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const { conversations, friends, fetchConversations, fetchFriends } = useFriendsStore();

  useEffect(() => {
    fetchConversations();
    fetchFriends();
  }, [fetchConversations, fetchFriends]);

  const filteredConversations = conversations.filter((c) =>
    c.friend.displayName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectConv = (conv: Conversation) => {
    const friendObj = friends.find((f) => f.friendId === conv.friend.id);
    if (friendObj) {
      onOpenConversation(friendObj);
    } else {
      // Fallback friendship wrapper
      onOpenConversation({
        id: `f_${conv.friend.id}`,
        userId: '',
        friendId: conv.friend.id,
        friend: conv.friend,
        status: 'active',
        createdAt: conv.updatedAt,
      });
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="mb-4 safe-top">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17131A] dark:text-white mb-1">
          Chats
        </h1>
        <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
          Permanent conversations with accepted friends
        </p>
      </div>

      {/* Search Field */}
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

      {/* Conversation List */}
      <div className="space-y-2">
        {filteredConversations.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title={searchQuery ? 'No conversations found' : 'No conversations yet.'}
            description={
              searchQuery
                ? 'Try a different search keyword.'
                : 'Start a random chat, connect with someone new, and become friends to chat permanently.'
            }
            actionText={!searchQuery ? 'START RANDOM CHAT' : undefined}
            onAction={onStartRandomChat}
          />
        ) : (
          filteredConversations.map((c) => (
            <div
              key={c.id}
              onClick={() => handleSelectConv(c)}
              className="flex items-center justify-between p-3.5 sm:p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/70 dark:border-purple-950/60 shadow-sm hover:shadow-md transition-all cursor-pointer btn-press"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1 mr-3">
                <div className="relative w-12 h-12 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shrink-0">
                  {renderAvatar(c.friend.avatarUrl, 'w-full h-full')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-0.5">
                    <h3 className="text-sm font-bold text-[#17131A] dark:text-white truncate">
                      {c.friend.displayName}
                    </h3>
                    <span className="text-[10px] text-[#74707A] dark:text-[#AAA3B0] shrink-0 ml-2">
                      {formatTime(c.updatedAt)}
                    </span>
                  </div>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] truncate">
                    {c.lastMessage ? c.lastMessage.content : 'Started a conversation'}
                  </p>
                </div>
              </div>

              {c.unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-[#5B1B66] dark:bg-[#C084FC] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                  {c.unreadCount}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
