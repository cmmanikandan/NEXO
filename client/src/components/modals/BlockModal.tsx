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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full max-w-sm bg-white dark:bg-[#19191B] rounded-r-card shadow-2xl border border-[#EDE7E3] dark:border-[#2A2A2D] p-6 text-center animate-in zoom-in-95 duration-150">
        <div className="flex justify-end mb-1">
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/40 text-red-500 flex items-center justify-center mx-auto mb-4 border border-red-200 dark:border-red-900/40">
          <Ban className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold text-[#171717] dark:text-[#F5F5F5] mb-1.5 font-sans">
          Block {targetUserName}?
        </h3>
        <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mb-6 leading-relaxed">
          You will be disconnected immediately and you will never be matched with this person again.
        </p>

        <div className="space-y-2">
          <button
            onClick={onConfirm}
            className="w-full py-3.5 rounded-r-btn font-bold text-xs bg-[#EF4444] text-white hover:bg-red-600 transition-colors shadow-xs btn-press"
          >
            Block User
          </button>
          <button
            onClick={onClose}
            className="w-full py-2.5 rounded-r-btn font-semibold text-xs text-[#737373] dark:text-[#A1A1AA] hover:bg-gray-100 dark:hover:bg-[#222225] transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default BlockModal;
