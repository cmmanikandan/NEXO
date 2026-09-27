import React, { useEffect, useState } from 'react';
import { Friendship, PersistentMessage } from '@shared/types';
import { renderAvatar } from '../lib/avatars';
import { ChatMessageList } from '../components/chat/ChatMessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { useFriendsStore } from '../store/useFriendsStore';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowLeft, MoreVertical, Shield } from 'lucide-react';

interface FriendChatPageProps {
  friendship: Friendship;
  onBack: () => void;
  onBlockFriend: () => void;
}

export const FriendChatPage: React.FC<FriendChatPageProps> = ({
  friendship,
  onBack,
  onBlockFriend,
}) => {
  const currentUserId = useAuthStore((state) => state.user?.id || '');
  const { activeMessages, fetchMessages, sendFriendMessage } = useFriendsStore();
  const [isTyping, setIsTyping] = useState(false);

  // Construct conversation ID
  const [u1, u2] = [currentUserId, friendship.friendId].sort();
  const conversationId = `conv_${u1}_${u2}`;

  useEffect(() => {
    fetchMessages(conversationId);
  }, [conversationId, fetchMessages]);

  const messages: PersistentMessage[] = activeMessages[conversationId] || [];

  const handleSend = (content: string) => {
    sendFriendMessage(friendship.friendId, content, conversationId);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#FAF8FC] dark:bg-[#0F0B12]">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/90 dark:bg-[#18121C]/90 backdrop-blur-md border-b border-purple-100/70 dark:border-purple-950/60 shrink-0 z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800">
            {renderAvatar(friendship.friend.avatarUrl, 'w-full h-full')}
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#18121C] ${
                friendship.isOnline !== false ? 'bg-[#20C997]' : 'bg-gray-400'
              }`}
            />
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#17131A] dark:text-white">
              {friendship.friend.displayName}
            </h2>
            <p className="text-[11px] text-[#20C997] font-medium flex items-center gap-1">
              {friendship.isOnline !== false ? '● Online' : 'Offline'}
            </p>
          </div>
        </div>

        <button
          onClick={onBlockFriend}
          className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
          title="Friend options"
        >
          <Shield className="w-4 h-4" />
        </button>
      </header>

      {/* Message History */}
      <div className="flex-1 flex flex-col min-h-0">
        <ChatMessageList
          messages={messages}
          currentUserId={currentUserId}
          partnerAvatar={friendship.friend.avatarUrl}
          isEphemeral={false}
        />

        {isTyping && <TypingIndicator label="Friend is typing..." />}
      </div>

      {/* Composer (No Next Person button here!) */}
      <ChatInput
        onSendMessage={handleSend}
        placeholder={`Message ${friendship.friend.displayName}...`}
      />
    </div>
  );
};
