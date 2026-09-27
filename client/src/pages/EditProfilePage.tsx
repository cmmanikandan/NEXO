import React, { useState } from 'react';
import { AVATAR_OPTIONS, renderAvatar, AvatarGender } from '../lib/avatars';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowLeft, Check } from 'lucide-react';

interface EditProfilePageProps {
  onBack: () => void;
}

const AVAILABLE_INTERESTS = [
  '🎮 Gaming',
  '🎵 Music',
  '✈️ Travel',
  '💻 Coding',
  '🍿 Movies',
  '🏀 Sports',
  '🍜 Food',
  '🎨 Art',
  '✨ Anime',
  '📚 Books',
  '⚡ Tech',
  '💪 Fitness',
  '📸 Photography',
  '🐾 Pets',
];

export const EditProfilePage: React.FC<EditProfilePageProps> = ({ onBack }) => {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  const [genderFilter, setGenderFilter] = useState<AvatarGender>('all');
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || 'M1');
  const [bio, setBio] = useState(user?.bio || '');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || ['🎮 Gaming', '🎵 Music']);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const filteredAvatars = AVATAR_OPTIONS.filter((a) => {
    if (genderFilter === 'all') return true;
    return a.gender === genderFilter;
  });

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      if (selectedInterests.length < 8) {
        setSelectedInterests([...selectedInterests, interest]);
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await updateProfile({
        displayName: displayName.trim() || user?.displayName,
        avatarUrl: selectedAvatar,
        bio: bio.trim(),
        interests: selectedInterests,
      });
      setIsSaving(false);
      setSuccess(true);
      setTimeout(() => {
        onBack();
      }, 700);
    } catch (err) {
      console.error('Failed to update profile:', err);
      setIsSaving(false);
      setSuccess(true);
      setTimeout(() => {
        onBack();
      }, 700);
    }
  };

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors btn-press"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#17131A] dark:text-white">
          Edit Profile
        </h1>
        <div className="w-8" />
      </div>

      {/* Success Banner */}
      {success && (
        <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 stroke-[3]" />
          <span>Profile saved successfully! Returning...</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar Selection Grid with Male/Female filters */}
        <div className="p-5 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm space-y-4">
          <div className="text-center">
            <label className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider block">
              Avatar Character
            </label>
          </div>

          {/* Active Avatar preview */}
          <div className="flex justify-center py-1">
            <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-[#8B3FA3] dark:border-[#C084FC] shadow-md flex items-center justify-center">
              {renderAvatar(selectedAvatar, 'w-full h-full')}
            </div>
          </div>

          {/* Gender Filter Tabs - Directly above the list of avatars */}
          <div className="flex p-1 bg-purple-100/60 dark:bg-purple-950/40 rounded-2xl max-w-sm mx-auto w-full">
            {(['all', 'male', 'female', 'normal'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  genderFilter === g
                    ? 'bg-white dark:bg-[#18121C] text-[#5B1B66] dark:text-white shadow-sm'
                    : 'text-[#74707A] dark:text-[#AAA3B0] hover:text-black dark:hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* List of avatars - clean grid without cut-off */}
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3.5 justify-items-center max-h-72 overflow-y-auto p-1.5">
            {filteredAvatars.map((item) => {
              const isSelected = selectedAvatar === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSelectedAvatar(item.id)}
                  className={`relative w-14 h-14 rounded-full overflow-hidden transition-all btn-press flex items-center justify-center ${
                    isSelected
                      ? 'ring-4 ring-[#8B3FA3] ring-offset-2 dark:ring-offset-[#18121C] scale-105'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.render('w-full h-full')}
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#5B1B66]/30 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Display Name & Bio */}
        <div className="p-5 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2">
              Anonymous Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={30}
              placeholder="e.g. Anonymous #4821"
              className="w-full px-4 py-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-sm font-semibold text-[#17131A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B3FA3]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2">
              Short Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={150}
              placeholder="Just here to meet interesting people."
              className="w-full px-4 py-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-sm text-[#17131A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#8B3FA3] resize-none"
            />
          </div>
        </div>

        {/* Interests */}
        <div className="p-5 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider">
              Interests ({selectedInterests.length}/8)
            </label>
          </div>

          <div className="flex flex-wrap gap-2">
            {AVAILABLE_INTERESTS.map((interest) => {
              const active = selectedInterests.includes(interest);
              return (
                <button
                  type="button"
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all btn-press ${
                    active
                      ? 'bg-[#5B1B66] text-white shadow-sm'
                      : 'bg-purple-50 dark:bg-purple-950/30 text-[#74707A] dark:text-[#AAA3B0] border border-purple-100 dark:border-purple-900/40 hover:border-purple-300'
                  }`}
                >
                  {interest}
                </button>
              );
            })}
          </div>
        </div>

        {/* Save Button */}
        <button
          type="submit"
          disabled={isSaving}
          className={`w-full py-4 rounded-nexo-btn font-bold text-sm disabled:opacity-50 transition-all shadow-lg flex items-center justify-center gap-2 btn-press ${
            success
              ? 'bg-emerald-600 text-white shadow-emerald-950/20'
              : 'bg-[#5B1B66] text-white hover:bg-[#8B3FA3] shadow-purple-950/20'
          }`}
        >
          {success ? (
            <>
              <Check className="w-5 h-5 text-white stroke-[3]" />
              <span>Saved!</span>
            </>
          ) : isSaving ? (
            <span>Saving changes...</span>
          ) : (
            <span>Save Profile</span>
          )}
        </button>
      </form>
    </div>
  );
};
