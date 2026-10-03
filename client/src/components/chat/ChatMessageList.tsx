import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from 'react';
import { cn, formatTime } from '../../lib/utils';
import { TemporaryMessage, PersistentMessage, MessageReply } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { Reply, Trash2, Clock, Copy, Flag, Check } from 'lucide-react';
import { nexoToast } from '../../store/useToastStore';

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
        <div className="text-center my-2 select-none">
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-medium bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D]">
            🔒 Anonymous temporary chat. Messages are never saved.
          </span>
        </div>
      ) : (
        <div className="text-center my-2 select-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-[#22C55E] border border-emerald-200/60 dark:border-emerald-900/60">
            🎉 Permanent Friends · You can chat anytime from Friends & Chats!
          </span>
        </div>
      )}

      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-48 text-center text-xs text-[#737373] dark:text-[#A1A1AA] select-none">
          <p className="font-semibold text-sm mb-1 text-[#171717] dark:text-[#F5F5F5]">Ready to chat?</p>
          <p>Break the ice and start the conversation.</p>
        </div>
      ) : (
        messages.map((msg) => {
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
        <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-[#EDE7E3] dark:border-[#2A2A2D] mb-0.5">
          {renderAvatar(partnerAvatar, 'w-full h-full')}
        </div>
      )}

      {/* Message Bubble: 18-22px radius */}
      <div
        onDoubleClick={triggerReply}
        className={cn(
          'max-w-[78%] sm:max-w-md px-3.5 py-2.5 rounded-[20px] text-sm leading-relaxed break-words shadow-2xs transition-all relative cursor-pointer',
          isDeleted
            ? 'bg-gray-100 dark:bg-[#19191B] text-gray-400 dark:text-gray-500 border border-[#EDE7E3] dark:border-[#2A2A2D] italic'
            : isMe
            ? 'bg-[#FF5A36] text-white rounded-br-[4px]'
            : 'bg-white dark:bg-[#19191B] text-[#171717] dark:text-[#F5F5F5] border border-[#EDE7E3] dark:border-[#2A2A2D] rounded-bl-[4px]'
        )}
      >
        {/* Quoted Replying Header */}
        {msg.replyTo && !isDeleted && (
          <div
            className={cn(
              'mb-2 px-2.5 py-1.5 rounded-xl text-xs border-l-2 flex flex-col gap-0.5',
              isMe
                ? 'bg-black/15 border-white text-white/95'
                : 'bg-[#FFF0EB] dark:bg-[#222225] border-[#FF5A36] text-[#171717] dark:text-[#F5F5F5]'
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

        {/* Footer: Expiry, Timestamp & Delivery Status */}
        <div
          className={cn(
            'text-[10px] mt-1 flex items-center justify-end gap-1.5 font-medium select-none',
            isMe ? 'text-[#FFE3DB]' : 'text-[#737373] dark:text-[#A1A1AA]'
          )}
        >
          {timeLeftLabel && (
            <span className="flex items-center gap-0.5 opacity-80" title="Message auto-expires after 24 hours">
              <Clock className="w-2.5 h-2.5" />
              <span>{timeLeftLabel}</span>
            </span>
          )}
          <span>{formatTime(time)}</span>

          {/* Delivery Status Indicator */}
          {isMe && !isDeleted && (
            <span
              className="inline-flex items-center ml-0.5"
              title={isRead ? 'Read by friend' : 'Sent'}
            >
              {isRead ? (
                <span className="text-[#FFE3DB] font-extrabold text-[11px] tracking-tighter leading-none">
                  ✓✓
                </span>
              ) : (
                <span className="text-[#FFE3DB]/80 font-bold text-[11px] leading-none">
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

      <div className="relative w-full max-w-md bg-white dark:bg-[#19191B] rounded-t-3xl sm:rounded-3xl border-t sm:border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-2xl px-5 pt-3 pb-8 sm:pb-5 z-10 animate-in slide-in-from-bottom duration-150 safe-bottom">
        <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-3.5" />

        {/* Quick Reactions Bar */}
        {!isDeleted && (
          <div className="flex items-center justify-around py-2.5 px-3 mb-3 bg-[#FFF0EB] dark:bg-[#222225] rounded-2xl border border-[#FFE3DB] dark:border-[#2A2A2D]">
            {QUICK_REACTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onReaction(emoji)}
                className="text-3xl hover:scale-125 active:scale-95 transition-transform p-1.5 rounded-xl cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Action Items */}
        <div className="space-y-1">
          {!isDeleted && (
            <button
              onClick={() =>
                onReply({
                  id: message.id,
                  senderName: isMe ? 'You' : 'Friend',
                  content: message.content,
                })
              }
              className="w-full py-3.5 px-4 rounded-xl text-left text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] hover:bg-[#FFF0EB] dark:hover:bg-[#222225] hover:text-[#FF5A36] flex items-center gap-3 transition-colors active:scale-[0.99]"
            >
              <Reply className="w-5 h-5 text-[#FF5A36] shrink-0" />
              <span className="text-[14px]">Reply</span>
            </button>
          )}

          {!isDeleted && (
            <button
              onClick={handleCopy}
              className="w-full py-3.5 px-4 rounded-xl text-left text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] hover:bg-[#FFF0EB] dark:hover:bg-[#222225] hover:text-[#FF5A36] flex items-center gap-3 transition-colors active:scale-[0.99]"
            >
              <Copy className="w-5 h-5 text-gray-400 shrink-0" />
              <span className="text-[14px]">Copy</span>
            </button>
          )}

          {!isEphemeral && (
            <button
              onClick={() => onDelete(false)}
              className="w-full py-3.5 px-4 rounded-xl text-left text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 flex items-center gap-3 transition-colors active:scale-[0.99]"
            >
              <Trash2 className="w-5 h-5 text-red-500 shrink-0" />
              <span className="text-[14px]">Delete for me</span>
            </button>
          )}

          {!isEphemeral && isMe && !isDeleted && (
            <button
              onClick={() => onDelete(true)}
              className="w-full py-3.5 px-4 rounded-xl text-left text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-3 transition-colors active:scale-[0.99]"
            >
              <Trash2 className="w-5 h-5 text-red-500 shrink-0" />
              <span className="text-[14px]">Delete for everyone</span>
            </button>
          )}

          {!isMe && (
            <button
              onClick={onReport}
              className="w-full py-3.5 px-4 rounded-xl text-left text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 flex items-center gap-3 transition-colors active:scale-[0.99]"
            >
              <Flag className="w-5 h-5 text-amber-500 shrink-0" />
              <span className="text-[14px]">Report</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessageList;
