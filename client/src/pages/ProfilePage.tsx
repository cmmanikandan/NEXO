import React, { useEffect, useState } from 'react';
import { renderAvatar } from '../lib/avatars';
import { Edit3, Settings, ShieldCheck, ArrowLeft } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { useProfile, useProfileCache } from '../store/useProfileCache';
import { PublicProfile } from '@shared/types';

interface ProfilePageProps {
  userId?: string;
  onBack?: () => void;
  onEditProfile?: () => void;
  onOpenSettings?: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  userId,
  onBack,
  onEditProfile,
  onOpenSettings,
}) => {
  const currentUser = useAuthStore((state) => state.user);
  const isOwnProfile = !userId || userId === currentUser?.id;
  const targetUserId = isOwnProfile ? (currentUser?.id || '') : userId;

  const cachedProfile = useProfile(targetUserId);
  const [fetchedProfile, setFetchedProfile] = useState<PublicProfile | null>(null);

  useEffect(() => {
    if (!isOwnProfile && targetUserId && !cachedProfile) {
      useProfileCache.getState().fetchProfile(targetUserId).then((p) => {
        if (p) setFetchedProfile(p);
      });
    }
  }, [isOwnProfile, targetUserId, cachedProfile]);

  const displayUser = isOwnProfile
    ? currentUser
    : (cachedProfile || fetchedProfile);

  if (!displayUser) return null;

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 justify-between select-none">
      <div>
        {/* Top Header with Back button */}
        <div className="flex items-center justify-between mb-6 safe-top">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                onClick={onBack}
                aria-label="Go back"
                className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] text-[#737373] dark:text-[#A1A1AA] transition-colors btn-press"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-[#F5F5F5] font-sans">
              {isOwnProfile ? 'Profile' : 'User Profile'}
            </h1>
          </div>
          {isOwnProfile && onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-2.5 rounded-r-btn bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:text-[#FF5A36] transition-colors btn-press shadow-xs"
              title="Settings"
              aria-label="Open Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Profile Card */}
        <div className="flex flex-col items-center text-center p-6 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs mb-6">
          {/* Avatar */}
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#FF5A36] shadow-md mb-4 flex items-center justify-center bg-white dark:bg-[#19191B]">
            {renderAvatar(displayUser.avatarUrl, 'w-full h-full')}
          </div>

          <h2 className="text-2xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-1">
            {displayUser.displayName}
          </h2>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] text-xs font-semibold mb-4 border border-[#FFE3DB] dark:border-[#2A2A2D]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anonymous Identity</span>
          </div>

          {/* Bio */}
          <p className="text-sm text-[#737373] dark:text-[#A1A1AA] max-w-sm mb-6 leading-relaxed italic">
            "{displayUser.bio || 'Just here to meet interesting people.'}"
          </p>

          {/* Interests */}
          {displayUser.interests && displayUser.interests.length > 0 && (
            <div className="w-full">
              <p className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2.5">
                {isOwnProfile ? 'My Interests' : 'Interests'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {displayUser.interests.map((interest, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-full bg-[#FFF0EB] dark:bg-[#222225] text-[#FF5A36] dark:text-[#FFE3DB] text-xs font-semibold border border-[#FFE3DB] dark:border-[#2A2A2D]"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        {isOwnProfile && (
          <div className="space-y-3">
            {onEditProfile && (
              <button
                onClick={onEditProfile}
                className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-xs flex items-center justify-center gap-2 btn-press"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            )}

            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="w-full py-3.5 rounded-r-btn font-semibold text-sm bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#171717] dark:text-[#F5F5F5] hover:bg-[#FFF0EB] dark:hover:bg-[#222225] transition-colors flex items-center justify-center gap-2 btn-press shadow-xs"
              >
                <Settings className="w-4 h-4 text-[#737373] dark:text-[#A1A1AA]" />
                <span>Settings</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
