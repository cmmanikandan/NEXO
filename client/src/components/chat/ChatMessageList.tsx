import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { cn, formatTime } from '../../lib/utils';
import { TemporaryMessage, PersistentMessage, MessageReply } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { Reply, Trash2, Camera, Clock, Copy, Flag, Check } from 'lucide-react';
import { nexoToast } from '../../lib/toast';

interface ChatMessageListProps {
  messages: (TemporaryMessage | PersistentMessage)[];
  currentUserId: string;
  partnerAvatar?: string;
  partnerName?: string;
  isEphemeral?: boolean;
  onReply?: (replyTo: MessageReply) => void;
  onDeleteMessage?: (messageId: string, forEveryone?: boolean) => void;
  onReaction?: (messageId: string, emoji: string) => void;
  onReportMessage?: (message: PersistentMessage | TemporaryMessage) => void;
}

export interface ChatMessageListHandle {
  scrollToBottom: (behavior?: ScrollBehavior) => void;
}

const QUICK_REACTIONS = ['❤️', '😂', '👍', '😮', '😢', '🔥'];

export const ChatMessageList = forwardRef<ChatMessageListHandle, ChatMessageListProps>(({
  messages,
  currentUserId,
  partnerAvatar = 'avatar-1',
  partnerName = 'Stranger',
  isEphemeral = false,
  onReply,
  onDeleteMessage,
  onReaction,
  onReportMessage,
}, ref) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedMessage, setSelectedMessage] = useState<PersistentMessage | TemporaryMessage | null>(null);

  // Expose scrollToBottom to parent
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

  // Automatically scroll to bottom when new messages arrive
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
      {/* Notice Header: Ephemeral random chat vs Permanent friends */}
      {isEphemeral ? (
        <div className="text-center my-2">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium bg-purple-100/60 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#EEDCF5] border border-purple-200/40 dark:border-purple-900/40">
            🔒 Anonymous temporary chat. Messages are never saved.
          </span>
        </div>
      ) : (
        <div className="text-center my-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-100/70 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-900/60">
            🎉 Permanent Friends · You can chat anytime from Friends & Chats!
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
              onLongPress={(m) => setSelectedMessage(m)}
            />
          );
        })
      )}
      <div ref={bottomRef} />

      {/* Long-press / Context Menu Bottom Sheet */}
      {selectedMessage && (
        <MessageActionMenu
          message={selectedMessage}
          isMe={selectedMessage.senderId === currentUserId}
          isEphemeral={isEphemeral}
          onClose={() => setSelectedMessage(null)}
          onReply={(reply) => {
            setSelectedMessage(null);
            onReply?.(reply);
          }}
          onDelete={(forEveryone) => {
            const mId = selectedMessage.id;
            setSelectedMessage(null);
            onDeleteMessage?.(mId, forEveryone);
          }}
          onReaction={(emoji) => {
            const mId = selectedMessage.id;
            setSelectedMessage(null);
            onReaction?.(mId, emoji);
          }}
          onReport={() => {
            const m = selectedMessage;
            setSelectedMessage(null);
            onReportMessage?.(m);
          }}
        />
      )}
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
  onLongPress: (msg: TemporaryMessage | PersistentMessage) => void;
}

const MessageItem: React.FC<MessageItemProps> = ({
  msg,
  isMe,
  isEphemeral = false,
  time,
  senderDisplayName,
  partnerAvatar,
  onReply,
  onLongPress,
}) => {
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [swipeOffset, setSwipeOffset] = useState<number>(0);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isDeleted = Boolean((msg as any).deleted);
  const expiresAt = (msg as any).expiresAt;
  const isRead = Boolean((msg as any).isRead);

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

    // Start 450ms long-press timer
    longPressTimerRef.current = setTimeout(() => {
      onLongPress(msg);
    }, 450);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (touchStartX === null || isDeleted) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - touchStartX;
    if (diff > 0 && diff < 80) {
      setSwipeOffset(diff);
    }
  };

  const handleTouchEnd = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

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
      onContextMenu={(e) => {
        e.preventDefault();
        onLongPress(msg);
      }}
    >
      {/* Partner Avatar for incoming messages */}
      {!isMe && (
        <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-purple-200 dark:border-purple-800 mb-0.5">
          {renderAvatar(partnerAvatar, 'w-full h-full')}
        </div>
      )}

      {/* Message Bubble */}
      <div
        onDoubleClick={triggerReply}
        className={cn(
          'max-w-[78%] sm:max-w-md px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-xs transition-all relative cursor-pointer',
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

        {/* Reactions Display (if any) */}
        {(msg as any).reactions && Object.keys((msg as any).reactions).length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {Object.entries((msg as any).reactions).map(([uid, emo]) => (
              <span
                key={uid}
                className="inline-flex items-center px-1.5 py-0.5 rounded-full text-xs bg-black/15 dark:bg-white/10"
              >
                {emo as string}
              </span>
            ))}
          </div>
        )}

        {/* Footer: Expiry, Timestamp & Message Delivery Status (✓ / ✓✓ purple) */}
        <div
          className={cn(
            'text-[10px] mt-1 flex items-center justify-end gap-1.5 font-medium select-none',
            isMe ? 'text-purple-200/90' : 'text-gray-400 dark:text-gray-500'
          )}
        >
          {timeLeftLabel && (
            <span className="flex items-center gap-0.5 opacity-80" title="Message auto-expires after 24 hours">
              <Clock className="w-2.5 h-2.5" />
              <span>{timeLeftLabel}</span>
            </span>
          )}
          <span>{formatTime(time)}</span>

          {/* Delivery Status Indicator for own sent messages */}
          {isMe && !isDeleted && (
            <span
              className="inline-flex items-center ml-0.5"
              title={isRead ? 'Read by friend' : 'Sent'}
            >
              {isRead ? (
                // Read: Double tick in purple brand color
                <span className="text-[#E9D5FF] dark:text-[#C084FC] font-extrabold text-[11px] tracking-tighter leading-none drop-shadow-xs">
                  ✓✓
                </span>
              ) : (
                // Sent: Single tick
                <span className="text-purple-200/75 font-bold text-[11px] leading-none">
                  ✓
                </span>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

interface MessageActionMenuProps {
  message: PersistentMessage | TemporaryMessage;
  isMe: boolean;
  isEphemeral?: boolean;
  onClose: () => void;
  onReply: (reply: MessageReply) => void;
  onDelete: (forEveryone?: boolean) => void;
  onReaction: (emoji: string) => void;
  onReport: () => void;
}

const MessageActionMenu: React.FC<MessageActionMenuProps> = ({
  message,
  isMe,
  isEphemeral = false,
  onClose,
  onReply,
  onDelete,
  onReaction,
  onReport,
}) => {
  const isDeleted = Boolean((message as any).deleted);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    nexoToast.show('Message copied to clipboard');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-sm sm:max-w-md bg-white dark:bg-[#18121C] rounded-t-3xl sm:rounded-3xl border-t sm:border border-purple-100 dark:border-purple-900/60 shadow-2xl px-4 pt-2.5 pb-6 sm:pb-4 z-10 animate-in slide-in-from-bottom duration-200 safe-bottom">
        {/* Sleek bottom sheet drag handle for mobile & clean top anchor */}
        <div className="w-10 h-1 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-2.5" />

        {/* Quick Reactions Bar - Compact and tight */}
        {!isDeleted && (
          <div className="flex items-center justify-around py-1.5 px-2 mb-2 bg-purple-50/90 dark:bg-purple-950/50 rounded-2xl border border-purple-100 dark:border-purple-900/50">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReaction(emoji)}
                className="text-2xl hover:scale-130 active:scale-95 transition-transform p-1 rounded-xl"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Action Items */}
        <div className="space-y-0.5">
          {!isDeleted && (
            <button
              onClick={() =>
                onReply({
                  id: message.id,
                  senderName: isMe ? 'You' : 'Friend',
                  content: message.content,
                })
              }
              className="w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#8B3FA3] flex items-center gap-2.5 transition-colors"
            >
              <Reply className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Reply</span>
            </button>
          )}

          {!isDeleted && (
            <button
              onClick={handleCopy}
              className="w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#8B3FA3] flex items-center gap-2.5 transition-colors"
            >
              <Copy className="w-4 h-4 text-gray-500" />
              <span>Copy</span>
            </button>
          )}

          {!isEphemeral && (
            <button
              onClick={() => onDelete(false)}
              className="w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 flex items-center gap-2.5 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Delete for me</span>
            </button>
          )}

          {!isEphemeral && isMe && !isDeleted && (
            <button
              onClick={() => onDelete(true)}
              className="w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2.5 transition-colors"
            >
              <Trash2 className="w-4 h-4 text-red-500" />
              <span>Delete for everyone</span>
            </button>
          )}

          {!isMe && (
            <button
              onClick={onReport}
              className="w-full py-2.5 px-3.5 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#8B3FA3] flex items-center gap-2.5 transition-colors"
            >
              <Flag className="w-4 h-4 text-amber-500" />
              <span>Report</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
