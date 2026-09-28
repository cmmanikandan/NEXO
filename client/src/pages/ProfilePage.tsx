import React, { useEffect, useState } from 'react';
import { renderAvatar } from '../lib/avatars';
import { Edit3, Settings, ShieldCheck, ArrowLeft, User } from 'lucide-react';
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
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 justify-between">
      <div>
        {/* Top Header with Back button */}
        <div className="flex items-center justify-between mb-8 safe-top">
          <div className="flex items-center gap-2">
            {onBack && (
              <button
                onClick={onBack}
                aria-label="Go back"
                className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors btn-press"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#17131A] dark:text-white">
              {isOwnProfile ? 'Profile' : 'User Profile'}
            </h1>
          </div>
          {isOwnProfile && onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] hover:bg-purple-100 transition-colors btn-press"
              title="Settings"
            >
              <Settings className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Profile Card */}
        <div className="flex flex-col items-center text-center p-6 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-md mb-6">
          {/* Large Avatar */}
          <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-[#8B3FA3] dark:border-[#C084FC] shadow-xl mb-4 flex items-center justify-center">
            {renderAvatar(displayUser.avatarUrl, 'w-full h-full')}
          </div>

          <h2 className="text-2xl font-extrabold text-[#17131A] dark:text-white mb-1">
            {displayUser.displayName}
          </h2>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-100/70 dark:bg-purple-950/50 text-[#8B3FA3] dark:text-[#C084FC] text-xs font-semibold mb-4">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Anonymous Identity</span>
          </div>

          {/* Bio */}
          <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] max-w-sm mb-6 leading-relaxed italic">
            "{displayUser.bio || 'Just here to meet interesting people.'}"
          </p>

          {/* Interests */}
          {displayUser.interests && displayUser.interests.length > 0 && (
            <div className="w-full">
              <p className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2.5">
                {isOwnProfile ? 'My Interests' : 'Interests'}
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {displayUser.interests.map((interest, idx) => (
                  <span
                    key={idx}
                    className="px-3.5 py-1.5 rounded-full bg-purple-50 dark:bg-purple-900/30 text-[#5B1B66] dark:text-[#EEDCF5] text-xs font-bold border border-purple-100 dark:border-purple-800/40"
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
                className="w-full py-3.5 rounded-nexo-btn font-bold text-sm bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-md flex items-center justify-center gap-2 btn-press"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            )}

            {onOpenSettings && (
              <button
                onClick={onOpenSettings}
                className="w-full py-3.5 rounded-nexo-btn font-semibold text-sm bg-white dark:bg-[#18121C] border border-purple-200/80 dark:border-purple-900/60 text-[#17131A] dark:text-white hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors flex items-center justify-center gap-2 btn-press shadow-sm"
              >
                <Settings className="w-4 h-4 text-[#8B3FA3] dark:text-[#C084FC]" />
                <span>Settings</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
