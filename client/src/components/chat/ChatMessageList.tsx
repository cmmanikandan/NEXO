import React, { useEffect, useRef } from 'react';
import { cn, formatTime } from '../../lib/utils';
import { TemporaryMessage, PersistentMessage, MessageReply } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { Reply } from 'lucide-react';

interface ChatMessageListProps {
  messages: (TemporaryMessage | PersistentMessage)[];
  currentUserId: string;
  partnerAvatar?: string;
  partnerName?: string;
  isEphemeral?: boolean;
  onReply?: (replyTo: MessageReply) => void;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  currentUserId,
  partnerAvatar = 'avatar-1',
  partnerName = 'Stranger',
  isEphemeral = false,
  onReply,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3 overscroll-contain select-text">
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
          const isMe = msg.senderId === currentUserId;
          const time = 'timestamp' in msg ? msg.timestamp : msg.createdAt;
          const senderDisplayName = isMe ? 'You' : partnerName;

          return (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2 group',
                isMe ? 'justify-end' : 'justify-start'
              )}
            >
              {/* Partner Avatar for incoming messages */}
              {!isMe && (
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-purple-200 dark:border-purple-800 mb-0.5">
                  {renderAvatar(partnerAvatar, 'w-full h-full')}
                </div>
              )}

              {/* Reply Action button for own messages (left of bubble) */}
              {isMe && onReply && (
                <button
                  type="button"
                  onClick={() => onReply({
                    id: msg.id,
                    senderName: senderDisplayName,
                    content: msg.content,
                  })}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-purple-100 dark:hover:bg-purple-950/50 text-gray-400 hover:text-[#5B1B66] dark:hover:text-[#C084FC] shrink-0"
                  title="Reply to this message"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
              )}

              {/* Message Bubble */}
              <div
                className={cn(
                  'max-w-[78%] sm:max-w-md px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm transition-all',
                  isMe
                    ? 'bg-[#5B1B66] text-white rounded-br-sm'
                    : 'bg-white dark:bg-[#18121C] text-[#17131A] dark:text-white border border-purple-100/80 dark:border-purple-950/60 rounded-bl-sm'
                )}
              >
                {/* Quoted Replying Header if this message is a reply */}
                {msg.replyTo && (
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

                {/* Main Message Text */}
                <p className="select-text whitespace-pre-wrap">{msg.content}</p>

                {/* Timestamp */}
                <div
                  className={cn(
                    'text-[10px] mt-1 text-right font-medium',
                    isMe ? 'text-purple-200/80' : 'text-gray-400 dark:text-gray-500'
                  )}
                >
                  {formatTime(time)}
                </div>
              </div>

              {/* Reply Action button for partner messages (right of bubble) */}
              {!isMe && onReply && (
                <button
                  type="button"
                  onClick={() => onReply({
                    id: msg.id,
                    senderName: senderDisplayName,
                    content: msg.content,
                  })}
                  className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity p-1.5 rounded-full hover:bg-purple-100 dark:hover:bg-purple-950/50 text-gray-400 hover:text-[#5B1B66] dark:hover:text-[#C084FC] shrink-0"
                  title="Reply to this message"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
};
