import React, { useState, useRef } from 'react';
import { Send, Smile, Reply, X, AlertTriangle } from 'lucide-react';
import { MessageReply } from '@shared/types';
import { detectSafetyConcerns, SafetyCheckResult } from '../../lib/safetyDetector';

interface ChatInputProps {
  onSendMessage: (content: string, replyTo?: MessageReply) => void;
  onTyping?: (isTyping: boolean) => void;
  onFocus?: () => void;
  placeholder?: string;
  disabled?: boolean;
  replyingTo?: MessageReply | null;
  onCancelReply?: () => void;
  isKeyboardOpen?: boolean;
}

const COMMON_EMOJIS = ['👋', '😄', '✨', '🔥', '🧡', '👀', '🎮', '🎧', '🚀', '💯'];

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onTyping,
  onFocus,
  placeholder = 'Message...',
  disabled = false,
  replyingTo,
  onCancelReply,
  isKeyboardOpen = false,
}) => {
  const [text, setText] = useState('');
  const [showEmojis, setShowEmojis] = useState(false);
  const [safetyWarning, setSafetyWarning] = useState<SafetyCheckResult | null>(null);
  const [acknowledgedWarningFor, setAcknowledgedWarningFor] = useState<string | null>(null);

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setText(val);

    // Live safety check
    const check = detectSafetyConcerns(val);
    if (check.hasWarning) {
      if (acknowledgedWarningFor !== val) {
        setSafetyWarning(check);
      }
    } else {
      setSafetyWarning(null);
      setAcknowledgedWarningFor(null);
    }

    if (onTyping) {
      onTyping(true);
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        onTyping(false);
      }, 1500);
    }
  };

  const executeSend = () => {
    if (!text.trim() || disabled) return;
    onSendMessage(text.trim(), replyingTo || undefined);
    setText('');
    setShowEmojis(false);
    setSafetyWarning(null);
    setAcknowledgedWarningFor(null);
    if (onCancelReply) onCancelReply();
    if (onTyping) onTyping(false);
  };

  const handleSend = () => {
    if (!text.trim() || disabled) return;

    const check = detectSafetyConcerns(text);
    if (check.hasWarning && acknowledgedWarningFor !== text) {
      setSafetyWarning(check);
      return;
    }

    executeSend();
  };

  const handleSendAnyway = () => {
    setAcknowledgedWarningFor(text);
    setSafetyWarning(null);
    executeSend();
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
    inputRef.current?.focus();
  };

  return (
    <div className={`relative bg-white dark:bg-[#19191B] border-t border-[#EDE7E3] dark:border-[#2A2A2D] shrink-0 ${isKeyboardOpen ? 'pb-2' : 'safe-bottom'}`}>
      {/* Client-Side Safety Warning Pill */}
      {safetyWarning && (
        <div className="flex items-center justify-between px-3.5 py-2 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/60 dark:border-amber-900/40 text-xs text-amber-900 dark:text-amber-200 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-[11px] block text-amber-700 dark:text-amber-400">
                Safety reminder
              </span>
              <span className="text-[11.5px] truncate block opacity-90">
                {safetyWarning.message}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSendAnyway}
            className="px-2.5 py-1 rounded-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] shrink-0 transition-colors shadow-xs"
          >
            Send anyway
          </button>
        </div>
      )}

      {/* Active Reply Preview Bar */}
      {replyingTo && (
        <div className="flex items-center justify-between px-4 py-2 bg-[#FFF0EB] dark:bg-[#222225] border-b border-[#FFE3DB] dark:border-[#2A2A2D] text-xs animate-in slide-in-from-bottom-2 duration-150">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <div className="w-1 h-7 rounded-full bg-[#FF5A36] shrink-0" />
            <Reply className="w-3.5 h-3.5 text-[#FF5A36] shrink-0" />
            <div className="min-w-0">
              <p className="font-semibold text-[#171717] dark:text-[#F5F5F5] truncate text-[11.5px]">
                Replying to <span className="font-bold">{replyingTo.senderName}</span>
              </p>
              <p className="text-[#737373] dark:text-[#A1A1AA] truncate text-[11px]">
                {replyingTo.content}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancelReply}
            className="p-1 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0"
            title="Cancel reply"
            aria-label="Cancel reply"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Quick emoji drawer */}
      {showEmojis && (
        <div className="absolute bottom-full left-4 mb-2 p-2 bg-white dark:bg-[#19191B] rounded-2xl shadow-xl border border-[#EDE7E3] dark:border-[#2A2A2D] flex gap-1.5 z-20 animate-in slide-in-from-bottom duration-150">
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

      <div className="flex items-center gap-2 px-3 py-2.5 max-w-3xl mx-auto">
        {/* Emoji Toggle Button */}
        <button
          type="button"
          onClick={() => setShowEmojis(!showEmojis)}
          className="p-2.5 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#222225] text-[#737373] dark:text-[#A1A1AA] hover:text-[#FF5A36] transition-colors btn-press shrink-0"
          title="Add emoji"
          aria-label="Add emoji"
        >
          <Smile className="w-5 h-5" />
        </button>

        {/* Text Input Box */}
        <input
          ref={inputRef}
          type="text"
          value={text}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setShowEmojis(false);
            onFocus?.();
          }}
          placeholder={replyingTo ? `Reply to ${replyingTo.senderName}...` : placeholder}
          disabled={disabled}
          maxLength={1000}
          className="flex-1 py-2.5 px-4 rounded-r-input bg-[#FFFAF8] dark:bg-[#0F0F10] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm text-[#171717] dark:text-[#F5F5F5] placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] transition-all"
        />

        {/* Send Button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!text.trim() || disabled}
          className="p-2.5 rounded-full bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-xs shrink-0 btn-press"
          title="Send message"
          aria-label="Send message"
        >
          <Send className="w-4 h-4 ml-0.5" />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
