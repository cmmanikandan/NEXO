import React, { useState, useRef, useEffect } from 'react';
import { Send, Smile, Plus } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  onTyping?: (isTyping: boolean) => void;
  placeholder?: string;
  disabled?: boolean;
}

const COMMON_EMOJIS = ['👋', '😄', '✨', '🔥', '💜', '👀', '🎮', '🎧', '🚀', '💯'];

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onTyping,
  placeholder = 'Message...',
  disabled = false,
}) => {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);

    if (onTyping) {
      onTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 1500);
    }
  };

  const handleSend = () => {
    if (!text.trim() || disabled) return;
    onSendMessage(text);
    setText('');
    setShowEmojis(false);
    if (onTyping) onTyping(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const addEmoji = (emoji: string) => {
    setText((prev) => prev + emoji);
    setShowEmojis(false);
  };

  return (
    <div className="relative p-3 bg-white dark:bg-[#18121C] border-t border-purple-100/70 dark:border-purple-950/60 safe-bottom">
      {/* Quick emoji drawer */}
      {showEmojis && (
        <div className="absolute bottom-full left-4 mb-2 p-2 bg-white dark:bg-[#18121C] rounded-2xl shadow-xl border border-purple-100 dark:border-purple-950/80 flex gap-1.5 z-20 animate-in slide-in-from-bottom duration-150">
          {COMMON_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => addEmoji(emoji)}
              className="p-1.5 hover:scale-125 transition-transform text-lg"
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 max-w-3xl mx-auto">
        {/* Action + Button */}
        <button
          type="button"
          onClick={() => setShowEmojis(!showEmojis)}
          className="p-2.5 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-900/30 text-[#8B3FA3] dark:text-[#C084FC] transition-colors btn-press shrink-0"
          title="Add emoji"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* Input box */}
        <input
          type="text"
          value={text}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={1000}
          className="flex-1 py-2.5 px-4 rounded-full bg-purple-50/70 dark:bg-purple-950/30 border border-purple-100/80 dark:border-purple-900/50 text-sm text-[#17131A] dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#8B3FA3] dark:focus:ring-[#C084FC] transition-all"
        />

        {/* Send Button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="p-2.5 rounded-full bg-[#5B1B66] text-white hover:bg-[#8B3FA3] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md shrink-0 btn-press"
          title="Send message"
        >
          <Send className="w-4 h-4 ml-0.5" />
        </button>
      </div>
    </div>
  );
};
