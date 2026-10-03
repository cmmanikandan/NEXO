import React from 'react';
import { Friendship } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { formatLastSeen } from '../../lib/utils';
import { useProfile } from '../../store/useProfileCache';
import { MessageSquare, Trash2, Ban, Flag, X } from 'lucide-react';

interface FriendProfileSheetProps {
  isOpen: boolean;
  friendship: Friendship | null;
  isOnline: boolean;
  lastSeen?: number;
  onClose: () => void;
  onMessage: (friendship: Friendship) => void;
  onRemoveFriend: (friendship: Friendship) => void;
  onBlockFriend: (friendship: Friendship) => void;
  onReportFriend: (friendship: Friendship) => void;
}

export const FriendProfileSheet: React.FC<FriendProfileSheetProps> = ({
  isOpen,
  friendship,
  isOnline,
  lastSeen,
  onClose,
  onMessage,
  onRemoveFriend,
  onBlockFriend,
  onReportFriend,
}) => {
  const cachedFriend = useProfile(friendship?.friendId || '', friendship?.friend);
  if (!isOpen || !friendship) return null;

  const friend = cachedFriend || friendship.friend;
  const statusText = isOnline ? 'Online' : formatLastSeen(lastSeen);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 select-none">
      {/* Backdrop tap to dismiss */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Sheet Content */}
      <div className="relative w-full max-w-md bg-white dark:bg-[#19191B] rounded-t-3xl sm:rounded-3xl border-t sm:border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-2xl p-6 z-10 animate-in slide-in-from-bottom duration-200 safe-bottom">
        {/* Drag handle pill on mobile */}
        <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close friend sheet"
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-[#222225] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Friend Identity Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-6">
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#FF5A36] shadow-md mb-3 bg-white dark:bg-[#19191B]">
            {renderAvatar(friend.avatarUrl, 'w-full h-full')}
            <span
              className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white dark:border-[#19191B] ${
                isOnline ? 'bg-[#22C55E]' : 'bg-gray-400'
              }`}
            />
          </div>

          <h3 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-1">
            {friend.displayName}
          </h3>

          <p className="text-xs font-semibold flex items-center gap-1.5 mb-2">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                isOnline ? 'bg-[#22C55E]' : 'bg-gray-400'
              }`}
            />
            <span className={isOnline ? 'text-[#22C55E]' : 'text-[#737373] dark:text-[#A1A1AA]'}>
              {statusText}
            </span>
          </p>

          {friend.bio && (
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] max-w-xs italic line-clamp-2">
              "{friend.bio}"
            </p>
          )}

          {/* Interests Tags */}
          {friend.interests && friend.interests.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 max-w-sm">
              {friend.interests.slice(0, 5).map((interest, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] dark:text-[#FFE3DB] border border-[#FFE3DB] dark:border-[#2A2A2D]"
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          <button
            onClick={() => onMessage(friendship)}
            className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-xs flex items-center justify-center gap-2 btn-press"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Message</span>
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onReportFriend(friendship)}
              className="py-2.5 px-3 rounded-r-btn text-xs font-semibold border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-[#EF4444] dark:hover:text-[#EF4444] hover:bg-gray-50 dark:hover:bg-[#222225] transition-colors flex items-center justify-center gap-1.5 btn-press"
            >
              <Flag className="w-3.5 h-3.5 text-amber-500" />
              <span>Report</span>
            </button>

            <button
              onClick={() => onRemoveFriend(friendship)}
              className="py-2.5 px-3 rounded-r-btn text-xs font-semibold border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center justify-center gap-1.5 btn-press"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
              <span>Remove</span>
            </button>

            <button
              onClick={() => onBlockFriend(friendship)}
              className="py-2.5 px-3 rounded-r-btn text-xs font-semibold border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors flex items-center justify-center gap-1.5 btn-press"
            >
              <Ban className="w-3.5 h-3.5 text-red-500" />
              <span>Block</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FriendProfileSheet;
