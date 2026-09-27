import React, { useEffect, useRef } from 'react';
import { cn, formatTime } from '../../lib/utils';
import { TemporaryMessage, PersistentMessage } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';

interface ChatMessageListProps {
  messages: (TemporaryMessage | PersistentMessage)[];
  currentUserId: string;
  partnerAvatar?: string;
  isEphemeral?: boolean;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  currentUserId,
  partnerAvatar = 'avatar-1',
  isEphemeral = false,
}) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
      {/* Notice Header for Ephemeral Random Chats */}
      {isEphemeral && (
        <div className="text-center my-3">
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

          return (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2',
                isMe ? 'justify-end' : 'justify-start'
              )}
            >
              {!isMe && (
                <div className="w-7 h-7 rounded-full overflow-hidden shrink-0 border border-purple-200 dark:border-purple-800">
                  {renderAvatar(partnerAvatar, 'w-full h-full')}
                </div>
              )}

              <div
                className={cn(
                  'max-w-[78%] sm:max-w-md px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words shadow-sm',
                  isMe
                    ? 'bg-[#5B1B66] text-white rounded-br-sm'
                    : 'bg-white dark:bg-[#18121C] text-[#17131A] dark:text-white border border-purple-100/80 dark:border-purple-950/60 rounded-bl-sm'
                )}
              >
                <p className="select-text">{msg.content}</p>
                <div
                  className={cn(
                    'text-[10px] mt-1 text-right font-medium',
                    isMe ? 'text-purple-200/80' : 'text-gray-400 dark:text-gray-500'
                  )}
                >
                  {formatTime(time)}
                </div>
              </div>
            </div>
          );
        })
      )}
      <div ref={bottomRef} />
    </div>
  );
};
