import React from 'react';
import { UserPlus, Sparkles } from 'lucide-react';

interface FriendRequestModalProps {
  isOpen: boolean;
  partnerName: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const FriendRequestModal: React.FC<FriendRequestModalProps> = ({
  isOpen,
  partnerName,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full max-w-sm bg-white dark:bg-[#19191B] rounded-r-card shadow-2xl border border-[#EDE7E3] dark:border-[#2A2A2D] p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="w-14 h-14 rounded-2xl bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] flex items-center justify-center mx-auto mb-4 border border-[#FFE3DB] dark:border-[#2A2A2D]">
          <UserPlus className="w-7 h-7" />
        </div>

        <h3 className="text-xl font-bold text-[#171717] dark:text-[#F5F5F5] mb-1.5 font-sans">
          Send friend request?
        </h3>
        <p className="text-sm text-[#737373] dark:text-[#A1A1AA] mb-6">
          Stay connected with <strong className="text-[#FF5A36]">{partnerName}</strong> after this temporary conversation ends.
        </p>

        <div className="space-y-2">
          <button
            onClick={onConfirm}
            className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-xs flex items-center justify-center gap-2 btn-press"
          >
            <Sparkles className="w-4 h-4 text-[#FFE3DB]" />
            <span>Send Request</span>
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-r-btn font-semibold text-sm text-[#737373] dark:text-[#A1A1AA] hover:bg-[#FFF0EB] dark:hover:bg-[#222225] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default FriendRequestModal;
