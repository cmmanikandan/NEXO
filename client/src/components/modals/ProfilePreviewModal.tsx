import React from 'react';
import { PublicProfile } from '@shared/types';
import { renderAvatar } from '../../lib/avatars';
import { UserPlus, Flag, Ban, X, Sparkles } from 'lucide-react';

interface ProfilePreviewModalProps {
  isOpen: boolean;
  profile: PublicProfile | null;
  onClose: () => void;
  onAddFriend?: () => void;
  onReport: () => void;
  onBlock: () => void;
  isFriend?: boolean;
  isRequestSent?: boolean;
}

export const ProfilePreviewModal: React.FC<ProfilePreviewModalProps> = ({
  isOpen,
  profile,
  onClose,
  onAddFriend,
  onReport,
  onBlock,
  isFriend = false,
  isRequestSent = false,
}) => {
  if (!isOpen || !profile) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs select-none">
      <div
        className="w-full sm:max-w-md bg-white dark:bg-[#19191B] rounded-t-3xl sm:rounded-r-card shadow-2xl border-t sm:border border-[#EDE7E3] dark:border-[#2A2A2D] p-6 safe-bottom animate-in slide-in-from-bottom duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header / Close */}
        <div className="flex items-center justify-between pb-3 border-b border-[#EDE7E3] dark:border-[#2A2A2D]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF5A36]">
            Stranger Profile
          </span>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-[#222225] text-gray-400 hover:text-gray-600 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Avatar & Display Name */}
        <div className="flex flex-col items-center text-center my-6">
          <div className="w-24 h-24 rounded-full overflow-hidden shadow-md border-2 border-[#FF5A36] mb-4 bg-white dark:bg-[#19191B]">
            {renderAvatar(profile.avatarUrl, 'w-full h-full')}
          </div>
          <h2 className="text-2xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-1">
            {profile.displayName}
          </h2>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-[#22C55E] text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
            Active Stranger
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="bg-[#FFFAF8] dark:bg-[#222225] rounded-2xl p-4 mb-4 text-center border border-[#EDE7E3] dark:border-[#2A2A2D]">
            <p className="text-sm text-[#737373] dark:text-[#A1A1AA] leading-relaxed italic">
              "{profile.bio}"
            </p>
          </div>
        )}

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="mb-6">
            <p className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] mb-2.5 uppercase tracking-wide">
              Interests
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              {profile.interests.map((interest, i) => (
                <span
                  key={i}
                  className="px-3 py-1.5 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] dark:text-[#FFE3DB] text-xs font-semibold border border-[#FFE3DB] dark:border-[#2A2A2D]"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-2.5">
          {onAddFriend && !isFriend && (
            <button
              onClick={onAddFriend}
              disabled={isRequestSent}
              className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs flex items-center justify-center gap-2 btn-press"
            >
              {isRequestSent ? (
                <>
                  <Sparkles className="w-4 h-4 text-[#FFE3DB]" />
                  <span>Friend Request Sent</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Add Friend</span>
                </>
              )}
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onReport}
              className="py-3 rounded-r-btn font-semibold text-xs border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-[#EF4444] dark:hover:text-[#EF4444] hover:bg-gray-50 dark:hover:bg-[#222225] transition-colors flex items-center justify-center gap-1.5 btn-press"
            >
              <Flag className="w-3.5 h-3.5 text-amber-500" />
              <span>Report</span>
            </button>
            <button
              onClick={onBlock}
              className="py-3 rounded-r-btn font-semibold text-xs border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-[#EF4444] dark:hover:text-[#EF4444] hover:bg-gray-50 dark:hover:bg-[#222225] transition-colors flex items-center justify-center gap-1.5 btn-press"
            >
              <Ban className="w-3.5 h-3.5 text-red-500" />
              <span>Block</span>
            </button>
          </div>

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

export default ProfilePreviewModal;
