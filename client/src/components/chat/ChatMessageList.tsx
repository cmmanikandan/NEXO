import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { cn, formatTime } from '../../lib/utils';
import { TemporaryMessage, PersistentMessage, MessageReply } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { Reply, Trash2, Camera, Clock } from 'lucide-react';

interface ChatMessageListProps {
  messages: (TemporaryMessage | PersistentMessage)[];
  currentUserId: string;
  partnerAvatar?: string;
  partnerName?: string;
  isEphemeral?: boolean;
  onReply?: (replyTo: MessageReply) => void;
  onDeleteMessage?: (messageId: string) => void;
}

export interface ChatMessageListHandle {
  scrollToBottom: (behavior?: ScrollBehavior) => void;
}

export const ChatMessageList = forwardRef<ChatMessageListHandle, ChatMessageListProps>(({
  messages,
  currentUserId,
  partnerAvatar = 'avatar-1',
  partnerName = 'Stranger',
  isEphemeral = false,
  onReply,
  onDeleteMessage,
}, ref) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Expose scrollToBottom to parent — scrolls ONLY this message container, never the document
  useImperativeHandle(ref, () => ({
    scrollToBottom: (behavior: ScrollBehavior = 'smooth') => {
      const el = containerRef.current;
      if (!el) return;
      if (behavior === 'instant') {
        el.scrollTop = el.scrollHeight;
      } else {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: 'smooth',
        });
      }
    },
  }));

  // Automatically scroll to bottom when new messages arrive without touching the window
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      if (containerRef.current) {
        containerRef.current.scrollTop = containerRef.current.scrollHeight;
      }
    });
  }, [messages]);

  return (
    <div
      ref={containerRef}
      className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3 overscroll-contain select-text"
    >
      {/* Notice Header for Ephemeral Random Chats */}
      {isEphemeral && (
        <div className="text-center my-2">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium bg-purple-100/60 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#EEDCF5] border border-purple-200/40 dark:border-purple-900/40">
            🔒 Anonymous temporary chat. Messages are never saved.
          </span>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-center text-xs text-[#74707A] dark:text-[#AAA3B0]">
          <p className="font-semibold text-sm mb-1 text-[#17131A] dark:text-white">Say hello!</p>
          <p>Break the ice and start the conversation.</p>
        </div>
      ) : (
        messages.map((msg) => {
          // Screenshot Notice Event
          if ((msg as any).type === 'screenshot') {
            return (
              <div key={msg.id} className="flex justify-center my-2 select-none animate-in fade-in">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-xs">
                  <Camera className="w-3.5 h-3.5" />
                  <span>📸 Screenshot taken in chat</span>
                </span>
              </div>
            );
          }

          const isMe = msg.senderId === currentUserId;
          const time = 'timestamp' in msg ? msg.timestamp : msg.createdAt;
          const senderDisplayName = isMe ? 'You' : partnerName;

          return (
            <MessageItem
              key={msg.id}
              msg={msg}
              isMe={isMe}
              isEphemeral={isEphemeral}
              time={time}
              senderDisplayName={senderDisplayName}
              partnerAvatar={partnerAvatar}
              onReply={onReply}
              onDeleteMessage={onDeleteMessage}
            />
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
});

ChatMessageList.displayName = 'ChatMessageList';

interface MessageItemProps {
  msg: TemporaryMessage | PersistentMessage;
  isMe: boolean;
  isEphemeral?: boolean;
  time: number | string;
  senderDisplayName: string;
  partnerAvatar: string;
  onReply?: (replyTo: MessageReply) => void;
  onDeleteMessage?: (messageId: string) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({
  msg,
  isMe,
  isEphemeral = false,
  time,
  senderDisplayName,
  partnerAvatar,
  onReply,
  onDeleteMessage,
}) => {
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState<number>(0);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const isDeleted = Boolean((msg as any).deleted);
  const expiresAt = (msg as any).expiresAt;

  // Remaining time formatted if applicable
  let timeLeftLabel = '';
  if (expiresAt && !isDeleted) {
    const remainingMs = expiresAt - Date.now();
    if (remainingMs > 0) {
      const hours = Math.floor(remainingMs / (1000 * 60 * 60));
      const mins = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
      if (hours > 0) {
        timeLeftLabel = `${hours}h left`;
      } else {
        timeLeftLabel = `${mins}m left`;
      }
    }
  }

  const triggerReply = () => {
    if (!onReply || isDeleted) return;
    onReply({
      id: msg.id,
      senderName: senderDisplayName,
      content: msg.content,
    });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isDeleted) return;
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (touchStartX === null || isDeleted) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartX;
    if (diff > 0 && diff < 80) {
      setSwipeOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    if (swipeOffset > 38 && !isDeleted) {
      triggerReply();
    }
    setTouchStartX(null);
    setSwipeOffset(0);
  };

  return (
    <div
      className={cn(
        'relative flex items-end gap-1.5 sm:gap-2 group transition-transform duration-150',
        isMe ? 'justify-end' : 'justify-start'
      )}
      style={{
        transform: swipeOffset > 0 ? `translateX(${swipeOffset}px)` : undefined,
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Partner Avatar for incoming messages */}
      {!isMe && (
        <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-purple-200 dark:border-purple-800 mb-0.5">
          {renderAvatar(partnerAvatar, 'w-full h-full')}
        </div>
      )}

      {/* Action buttons for own messages (left of bubble) */}
      {isMe && !isDeleted && (
        <div className="flex items-center gap-0.5 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          {/* Manual Delete button */}
          {!isEphemeral && onDeleteMessage && (
            <button
              type="button"
              onClick={() => setShowConfirmDelete(true)}
              className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-950/50 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete message"
              aria-label="Delete message"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Reply button */}
          {onReply && (
            <button
              type="button"
              onClick={triggerReply}
              className="p-1.5 rounded-full hover:bg-purple-100 dark:hover:bg-purple-950/50 text-gray-400 hover:text-[#5B1B66] dark:hover:text-[#C084FC] transition-colors"
              title="Reply"
              aria-label="Reply to message"
            >
              <Reply className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Message Bubble */}
      <div
        onDoubleClick={triggerReply}
        className={cn(
          'max-w-[78%] sm:max-w-md px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm transition-all',
          isDeleted
            ? 'bg-purple-50/60 dark:bg-purple-950/30 text-gray-400 dark:text-gray-500 border border-purple-100/50 dark:border-purple-900/30 italic'
            : isMe
            ? 'bg-[#5B1B66] text-white rounded-br-sm'
            : 'bg-white dark:bg-[#18121C] text-[#17131A] dark:text-white border border-purple-100/80 dark:border-purple-950/60 rounded-bl-sm'
        )}
      >
        {/* Quoted Replying Header if this message is a reply */}
        {msg.replyTo && !isDeleted && (
          <div
            className={cn(
              'mb-2 px-2.5 py-1.5 rounded-xl text-xs border-l-2 flex flex-col gap-0.5',
              isMe
                ? 'bg-black/20 border-white/80 text-white/90'
                : 'bg-purple-50/80 dark:bg-purple-950/60 border-[#8B3FA3] text-[#5B1B66] dark:text-[#EEDCF5]'
            )}
          >
            <span className="font-bold text-[10.5px] flex items-center gap-1 opacity-90">
              <Reply className="w-3 h-3 rotate-180 inline" />
              {msg.replyTo.senderName}
            </span>
            <span className="line-clamp-1 italic text-[11px] opacity-80">
              {msg.replyTo.content}
            </span>
          </div>
        )}

        {/* Main Message Text / Deleted State */}
        {isDeleted ? (
          <div className="flex items-center gap-1.5 select-none text-xs">
            <Trash2 className="w-3 h-3 opacity-60" />
            <span>This message was deleted</span>
          </div>
        ) : (
          <p className="select-text whitespace-pre-wrap">{msg.content}</p>
        )}

        {/* Footer: Timestamp & Expiry */}
        <div
          className={cn(
            'text-[10px] mt-1 flex items-center justify-end gap-2 font-medium',
            isMe ? 'text-purple-200/80' : 'text-gray-400 dark:text-gray-500'
          )}
        >
          {timeLeftLabel && (
            <span className="flex items-center gap-0.5 opacity-80" title="Message auto-expires after 24 hours">
              <Clock className="w-2.5 h-2.5" />
              <span>{timeLeftLabel}</span>
            </span>
          )}
          <span>{formatTime(time)}</span>
        </div>
      </div>

      {/* Reply Action button for partner messages (right of bubble) */}
      {!isMe && onReply && !isDeleted && (
        <button
          type="button"
          onClick={triggerReply}
          className="opacity-75 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 active:scale-90 transition-all p-1.5 sm:p-2 rounded-full hover:bg-purple-100 dark:hover:bg-purple-950/50 text-[#8B3FA3] sm:text-gray-400 sm:hover:text-[#5B1B66] dark:text-[#C084FC] dark:sm:text-gray-400 dark:sm:hover:text-[#C084FC] shrink-0 touch-manipulation"
          title="Reply"
          aria-label="Reply to message"
        >
          <Reply className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
        </button>
      )}

      {/* Delete Confirmation Dialog */}
      {showConfirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-100">
          <div className="bg-white dark:bg-[#1C1622] rounded-2xl max-w-xs w-full p-4 border border-purple-100 dark:border-purple-900/50 shadow-2xl">
            <h4 className="text-sm font-bold text-gray-900 dark:text-white mb-1.5">
              Delete message?
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              This message will be deleted for everyone in this chat.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  setShowConfirmDelete(false);
                  onDeleteMessage?.(msg.id);
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 text-white transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
