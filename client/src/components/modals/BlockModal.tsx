import React from 'react';
import { Ban, X } from 'lucide-react';

interface BlockModalProps {
  isOpen: boolean;
  targetUserName: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const BlockModal: React.FC<BlockModalProps> = ({
  isOpen,
  targetUserName,
  onConfirm,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm bg-white dark:bg-[#18121C] rounded-nexo-card shadow-2xl border border-purple-100 dark:border-purple-950/60 p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="flex justify-end mb-1">
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-4">
          <Ban className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold text-[#17131A] dark:text-white mb-1.5">
          Block {targetUserName}?
        </h3>
        <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mb-6 leading-relaxed">
          You will be disconnected immediately and you will never be matched with this person again.
        </p>

        <div className="space-y-2">
          <button
            onClick={onConfirm}
            className="w-full py-3.5 rounded-nexo-btn font-bold text-xs bg-[#EF4444] text-white hover:bg-red-600 transition-colors shadow-md btn-press"
          >
            Block User
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-nexo-btn font-semibold text-xs text-[#74707A] dark:text-[#AAA3B0] hover:bg-gray-100 dark:hover:bg-purple-950/30 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
