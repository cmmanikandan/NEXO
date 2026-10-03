import React from 'react';
import { LogOut, RefreshCw, X } from 'lucide-react';

interface LeaveChatModalProps {
  isOpen: boolean;
  onLeaveHome: () => void;
  onFindAnother: () => void;
  onClose: () => void;
}

export const LeaveChatModal: React.FC<LeaveChatModalProps> = ({
  isOpen,
  onLeaveHome,
  onFindAnother,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full sm:max-w-sm bg-white dark:bg-[#19191B] rounded-t-3xl sm:rounded-r-card shadow-2xl border-t sm:border border-[#EDE7E3] dark:border-[#2A2A2D] p-6 safe-bottom animate-in slide-in-from-bottom duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-[#EDE7E3] dark:border-[#2A2A2D] mb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-red-500">
            Leave Conversation
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-2 font-sans">
          Leave this chat?
        </h3>
        <p className="text-sm text-[#737373] dark:text-[#A1A1AA] mb-6 leading-relaxed">
          Your temporary conversation won't be saved and all messages will disappear forever.
        </p>

        <div className="space-y-2.5">
          <button
            onClick={onFindAnother}
            className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-xs flex items-center justify-center gap-2 btn-press"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Find Another Stranger</span>
          </button>

          <button
            onClick={onLeaveHome}
            className="w-full py-3 rounded-r-btn font-semibold text-sm border border-red-200 dark:border-red-950 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center justify-center gap-2 btn-press"
          >
            <LogOut className="w-4 h-4" />
            <span>Leave Chat</span>
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 text-center text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeaveChatModal;
