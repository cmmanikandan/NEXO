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
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      {/* Backdrop tap to dismiss */}
      <div className="fixed inset-0" onClick={onClose} />

      {/* Sheet Content */}
      <div className="relative w-full max-w-md bg-white dark:bg-[#18121C] rounded-t-3xl sm:rounded-3xl border-t sm:border border-purple-100 dark:border-purple-900/60 shadow-2xl p-6 z-10 animate-in slide-in-from-bottom duration-200 safe-bottom">
        {/* Drag handle pill on mobile */}
        <div className="w-12 h-1.5 bg-gray-300 dark:bg-gray-700 rounded-full mx-auto mb-4 sm:hidden" />

        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close friend sheet"
          className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-purple-950/40 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Friend Identity Header */}
        <div className="flex flex-col items-center text-center mt-2 mb-6">
          <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-purple-200 dark:border-purple-800 shadow-md mb-3">
            {renderAvatar(friend.avatarUrl, 'w-full h-full')}
            <span
              className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-white dark:border-[#18121C] ${
                isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
              }`}
            />
          </div>

          <h3 className="text-xl font-extrabold text-[#17131A] dark:text-white mb-1">
            {friend.displayName}
          </h3>

          <p className="text-xs font-semibold flex items-center gap-1.5 mb-2">
            <span
              className={`inline-block w-2 h-2 rounded-full ${
                isOnline ? 'bg-[#20C997]' : 'bg-gray-400'
              }`}
            />
            <span className={isOnline ? 'text-[#20C997]' : 'text-[#74707A] dark:text-[#AAA3B0]'}>
              {statusText}
            </span>
          </p>

          {friend.bio && (
            <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] max-w-xs italic line-clamp-2">
              "{friend.bio}"
            </p>
          )}

          {/* Interests Tags */}
          {friend.interests && friend.interests.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3 max-w-sm">
              {friend.interests.slice(0, 5).map((interest, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] border border-purple-100 dark:border-purple-900/40"
                >
                  {interest}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Primary Action: Message */}
        <div className="mb-4">
          <button
            onClick={() => {
              onClose();
              onMessage(friendship);
            }}
            className="w-full py-3.5 px-4 rounded-2xl bg-[#5B1B66] dark:bg-[#8B3FA3] text-white font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-600/20 btn-press"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Message</span>
          </button>
        </div>

        {/* Secondary Actions Divider */}
        <div className="pt-2 border-t border-purple-100/80 dark:border-purple-900/40 space-y-1">
          <button
            onClick={() => {
              onClose();
              onRemoveFriend(friendship);
            }}
            className="w-full py-2.5 px-3 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2.5 transition-colors"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
            <span>Remove Friend</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onBlockFriend(friendship);
            }}
            className="w-full py-2.5 px-3 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/30 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-2.5 transition-colors"
          >
            <Ban className="w-4 h-4 text-red-500" />
            <span>Block</span>
          </button>

          <button
            onClick={() => {
              onClose();
              onReportFriend(friendship);
            }}
            className="w-full py-2.5 px-3 rounded-xl text-left text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-[#8B3FA3] dark:hover:text-[#C084FC] flex items-center gap-2.5 transition-colors"
          >
            <Flag className="w-4 h-4 text-gray-400 dark:text-gray-500" />
            <span>Report</span>
          </button>
        </div>
      </div>
    </div>
  );
};
