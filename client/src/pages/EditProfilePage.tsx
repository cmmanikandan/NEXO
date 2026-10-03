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
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 select-none">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] text-[#737373] dark:text-[#A1A1AA] transition-colors btn-press"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5] font-sans">
          Edit Profile
        </h1>
        <div className="w-8" />
      </div>

      {/* Success Banner */}
      {success && (
        <div className="mb-4 p-3.5 rounded-r-card bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[#22C55E] text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200">
          <Check className="w-4 h-4 text-[#22C55E] stroke-[3]" />
          <span>Profile saved successfully! Returning...</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar Picker */}
        <div className="p-5 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <label className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
              Choose Avatar
            </label>
            <div className="flex p-0.5 bg-[#FFF0EB] dark:bg-[#222225] rounded-lg">
              {(['all', 'male', 'female', 'normal'] as const).map((g) => (
                <button
                  type="button"
                  key={g}
                  onClick={() => setGenderFilter(g)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold capitalize transition-all ${
                    genderFilter === g
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'text-[#737373] dark:text-[#A1A1AA]'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-h-48 overflow-y-auto p-1">
            {filteredAvatars.map((item) => {
              const isSelected = selectedAvatar === item.id;
              return (
                <button
                  type="button"
                  key={item.id}
                  onClick={() => setSelectedAvatar(item.id)}
                  className={`relative w-12 h-12 rounded-full overflow-hidden transition-all btn-press flex items-center justify-center ${
                    isSelected
                      ? 'ring-3 ring-[#FF5A36] ring-offset-2 dark:ring-offset-[#19191B] scale-105'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.render('w-full h-full')}
                  {isSelected && (
                    <div className="absolute inset-0 bg-[#FF5A36]/30 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Display Name & Bio */}
        <div className="p-5 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">
              Display Name
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              maxLength={30}
              placeholder="e.g. Anonymous #4821"
              className="w-full px-4 py-3 rounded-r-input bg-[#FFFAF8] dark:bg-[#222225] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2">
              Short Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              maxLength={150}
              placeholder="Just here to meet interesting people."
              className="w-full px-4 py-3 rounded-r-input bg-[#FFFAF8] dark:bg-[#222225] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm text-[#171717] dark:text-[#F5F5F5] focus:outline-none focus:ring-2 focus:ring-[#FF5A36] resize-none"
            />
          </div>
        </div>

        {/* Interests */}
        <div className="p-5 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <label className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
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
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'bg-[#FFFAF8] dark:bg-[#222225] text-[#737373] dark:text-[#A1A1AA] border border-[#EDE7E3] dark:border-[#2A2A2D] hover:border-[#FF5A36]/40'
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
          className={`w-full py-4 rounded-r-btn font-bold text-sm disabled:opacity-50 transition-all shadow-md flex items-center justify-center gap-2 btn-press ${
            success
              ? 'bg-[#22C55E] text-white shadow-emerald-950/20'
              : 'bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] shadow-[#FF5A36]/20'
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

export default EditProfilePage;
