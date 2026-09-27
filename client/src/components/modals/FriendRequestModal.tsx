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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-[#18121C] rounded-nexo-card shadow-2xl border border-purple-100 dark:border-purple-950/60 p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="w-16 h-16 rounded-3xl bg-purple-100 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#C084FC] flex items-center justify-center mx-auto mb-4">
          <UserPlus className="w-8 h-8" />
        </div>

        <h3 className="text-xl font-bold text-[#17131A] dark:text-white mb-1.5">
          Send friend request?
        </h3>
        <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] mb-6">
          Stay connected with <strong className="text-[#5B1B66] dark:text-[#C084FC]">{partnerName}</strong> after this temporary conversation ends.
        </p>

        <div className="space-y-2">
          <button
            onClick={onConfirm}
            className="w-full py-3.5 rounded-nexo-btn font-bold text-sm bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-md flex items-center justify-center gap-2 btn-press"
          >
            <Sparkles className="w-4 h-4 text-yellow-300" />
            Send Request
          </button>
          <button
            onClick={onClose}
            className="w-full py-3 rounded-nexo-btn font-semibold text-sm text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
