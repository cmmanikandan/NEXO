import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Friendship, PersistentMessage, MessageReply, TemporaryMessage } from '@shared/types';
import { renderAvatar } from '../lib/avatars';
import { ChatMessageList, ChatMessageListHandle } from '../components/chat/ChatMessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { TypingIndicator } from '../components/chat/TypingIndicator';
import { NexoToastContainer } from '../components/common/NexoToastContainer';
import { ReportModal } from '../components/modals/ReportModal';
import { useFriendsStore } from '../store/useFriendsStore';
import { useAuthStore } from '../store/useAuthStore';
import { useVisualViewport } from '../hooks/useVisualViewport';
import { ArrowLeft, MoreVertical, Clock, Camera, Trash2, Ban, Flag } from 'lucide-react';
import { nexoToast } from '../lib/toast';
import { formatLastSeen } from '../lib/utils';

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
  const {
    activeMessages,
    subscribeToMessages,
    sendFriendMessage,
    deleteMessage,
    sendScreenshotNotice,
    friendPresenceMap,
    watchFriendPresence,
    removeFriend,
    markMessagesAsRead,
    sendReaction,
  } = useFriendsStore();

  const [isTyping, setIsTyping] = useState(false);
  const [replyingTo, setReplyingTo] = useState<MessageReply | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [confirmModal, setConfirmModal] = useState<'remove' | 'block' | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportedMessage, setReportedMessage] = useState<PersistentMessage | TemporaryMessage | null>(null);

  // Keyboard-aware layout
  const viewport = useVisualViewport();
  const messageScrollRef = useRef<ChatMessageListHandle>(null);

  // Construct deterministic conversation ID
  const [u1, u2] = [currentUserId, friendship.friendId].sort();
  const conversationId = `conv_${u1}_${u2}`;

  // 1. Real-time message subscription (Firestore 24h messages)
  useEffect(() => {
    const unsub = subscribeToMessages(conversationId);
    return () => unsub();
  }, [conversationId, subscribeToMessages]);

  // 2. Watch friend presence
  useEffect(() => {
    const unsub = watchFriendPresence(friendship.friendId);
    return () => unsub();
  }, [friendship.friendId, watchFriendPresence]);

  const messages: PersistentMessage[] = activeMessages[conversationId] || [];

  // 3. Mark incoming messages as read when viewing this conversation
  useEffect(() => {
    const hasUnread = messages.some((m) => m.senderId === friendship.friendId && !m.isRead);
    if (hasUnread) {
      markMessagesAsRead(conversationId, friendship.friendId);
    }
  }, [conversationId, friendship.friendId, messages, markMessagesAsRead]);

  // 4. Screenshot Detection (Best-effort web heuristic)
  const triggerScreenshotAlert = useCallback(() => {
    sendScreenshotNotice(conversationId, friendship.friendId);
    nexoToast.show('📸 Screenshot notice posted to chat');
  }, [conversationId, friendship.friendId, sendScreenshotNotice]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen key
      if (e.key === 'PrintScreen') {
        triggerScreenshotAlert();
      }
      // Mac Cmd+Shift+3, Cmd+Shift+4, or Windows Win+Shift+S
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === '3' || e.key === '4' || e.key === 'S' || e.key === 's')) {
        triggerScreenshotAlert();
      }
    };

    window.addEventListener('keyup', handleKeyDown);
    return () => {
      window.removeEventListener('keyup', handleKeyDown);
    };
  }, [triggerScreenshotAlert]);

  const handleSend = (content: string, replyTo?: MessageReply) => {
    sendFriendMessage(friendship.friendId, content, conversationId, replyTo);
    setReplyingTo(null);
  };

  const handleDeleteMessage = async (messageId: string) => {
    const ok = await deleteMessage(conversationId, messageId);
    if (ok) {
      nexoToast.show('Message deleted');
    }
  };

  const handleReaction = (messageId: string, emoji: string) => {
    sendReaction(conversationId, messageId, emoji, friendship.friendId);
  };

  const handleReportMessage = (msg: PersistentMessage | TemporaryMessage) => {
    setReportedMessage(msg);
    setShowReportModal(true);
  };

  const handleRemoveFriend = async () => {
    const ok = await removeFriend(friendship.friendId);
    if (ok) {
      nexoToast.show(`Removed ${friendship.friend.displayName}`);
      onBack();
    }
    setConfirmModal(null);
  };

  const handleBlockFriend = () => {
    setConfirmModal(null);
    onBlockFriend();
  };

  const presence = friendPresenceMap[friendship.friendId];
  const isOnline = presence?.isOnline ?? (friendship.isOnline !== false);
  const statusLabel = isOnline ? '● Online' : formatLastSeen(presence?.lastSeen);

  return (
    <div
      className="fixed inset-x-0 max-w-2xl mx-auto flex flex-col bg-[#FAF8FC] dark:bg-[#0F0B12] overflow-hidden z-20"
      style={{
        top: `${viewport.offsetTop}px`,
        height: `${viewport.height}px`,
        maxHeight: `${viewport.height}px`,
      }}
    >
      {/* Pinned Top Navigation Bar */}
      <header className="flex items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#18121C]/95 backdrop-blur-xl border-b border-purple-100/70 dark:border-purple-950/60 shrink-0 z-30 safe-top">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors btn-press"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="relative w-10 h-10 rounded-full overflow-hidden border border-purple-200 dark:border-purple-800 shadow-sm">
            {renderAvatar(friendship.friend.avatarUrl, 'w-full h-full')}
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-[#18121C] ${
                isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
              }`}
            />
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#17131A] dark:text-white">
              {friendship.friend.displayName}
            </h2>
            <p className={`text-[11px] font-medium flex items-center gap-1 ${
              isOnline ? 'text-[#20C997]' : 'text-gray-400 dark:text-gray-500'
            }`}>
              {statusLabel}
            </p>
          </div>
        </div>

        {/* Header Right Actions */}
        <div className="flex items-center gap-1">
          {/* Screenshot notice quick button */}
          <button
            onClick={triggerScreenshotAlert}
            className="p-2 rounded-xl text-gray-400 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors btn-press"
            title="Post screenshot notice"
            aria-label="Screenshot notice"
          >
            <Camera className="w-4 h-4" />
          </button>

          {/* Options Menu */}
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 rounded-xl text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors btn-press"
              title="Options"
              aria-label="Options"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-[#1C1622] rounded-xl shadow-xl border border-purple-100 dark:border-purple-900/60 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      triggerScreenshotAlert();
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-amber-50 dark:hover:bg-amber-950/30 hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-2"
                  >
                    <Camera className="w-3.5 h-3.5 text-amber-500" />
                    <span>Report Screenshot</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setShowReportModal(true);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#8B3FA3] flex items-center gap-2"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-500" />
                    <span>Report User</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setConfirmModal('remove');
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    <span>Remove Friend</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setConfirmModal('block');
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2"
                  >
                    <Ban className="w-3.5 h-3.5 text-red-500" />
                    <span>Block User</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 24-Hour Message Auto-Delete Notice Bar */}
      <div className="shrink-0 px-4 py-1.5 bg-purple-50/70 dark:bg-purple-950/30 border-b border-purple-100/50 dark:border-purple-900/30 flex items-center justify-center gap-1.5 text-[11px] text-[#74707A] dark:text-[#AAA3B0]">
        <Clock className="w-3.5 h-3.5 text-[#8B3FA3] dark:text-[#C084FC]" />
        <span>Friendship is permanent · Messages auto-delete after 24 hrs</span>
      </div>

      {/* Message History - ONLY this area scrolls */}
      <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden bg-[#FAF8FC] dark:bg-[#0F0B12]">
        <ChatMessageList
          ref={messageScrollRef}
          messages={messages}
          currentUserId={currentUserId}
          partnerAvatar={friendship.friend.avatarUrl}
          partnerName={friendship.friend.displayName}
          isEphemeral={false}
          onReply={setReplyingTo}
          onDeleteMessage={handleDeleteMessage}
          onReaction={handleReaction}
          onReportMessage={handleReportMessage}
        />

        {isTyping && <TypingIndicator label="Friend is typing..." />}

        {/* Floating NEXO Toast Container */}
        <NexoToastContainer position="chat" className="bottom-2" />
      </div>

      {/* Pinned Bottom Composer */}
      <div className="shrink-0 z-30 bg-white dark:bg-[#18121C]">
        <ChatInput
          onSendMessage={handleSend}
          onFocus={() => messageScrollRef.current?.scrollToBottom('instant')}
          placeholder={`Message ${friendship.friend.displayName}...`}
          replyingTo={replyingTo}
          onCancelReply={() => setReplyingTo(null)}
          isKeyboardOpen={viewport.isKeyboardOpen}
        />
      </div>

      {/* Confirmation Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white dark:bg-[#1C1622] rounded-2xl max-w-xs w-full p-4 border border-purple-100 dark:border-purple-900/50 shadow-2xl">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1.5">
              {confirmModal === 'remove' ? 'Remove Friend?' : 'Block User?'}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              {confirmModal === 'remove'
                ? `Remove ${friendship.friend.displayName} from your permanent friends list?`
                : `Block ${friendship.friend.displayName}? They will no longer be able to message you.`}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmModal === 'remove' ? handleRemoveFriend : handleBlockFriend}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                {confirmModal === 'remove' ? 'Remove' : 'Block'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {showReportModal && (
        <ReportModal
          isOpen={showReportModal}
          targetUserId={friendship.friendId}
          targetUserName={friendship.friend.displayName}
          onClose={() => {
            setShowReportModal(false);
            setReportedMessage(null);
          }}
          onReportSuccess={() => {
            nexoToast.show('Report submitted. Thank you for helping keep the community safe.');
            setShowReportModal(false);
            setReportedMessage(null);
          }}
        />
      )}
    </div>
  );
};
