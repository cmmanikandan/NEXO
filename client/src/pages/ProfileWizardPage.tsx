import React, { useState } from 'react';
import { AVATAR_OPTIONS, renderAvatar, AvatarGender } from '../lib/avatars';
import { useAuthStore } from '../store/useAuthStore';
import { Sparkles, ArrowRight, ArrowLeft, Check, User, Heart, MessageSquare } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';

interface ProfileWizardPageProps {
  onComplete: () => void;
}

const INTERESTS_LIST = [
  '🎮 Gaming',
  '🎵 Music',
  '🍿 Movies',
  '✈️ Travel',
  '💻 Coding',
  '🍜 Food',
  '🎨 Art',
  '✨ Anime',
  '📚 Books',
  '⚡ Tech',
  '💪 Fitness',
  '📸 Photography',
  '🚀 Space',
  '🐾 Pets',
];

const QUICK_BIOS = [
  'Just here to meet interesting people from around the world.',
  'Night owl looking for good conversations & chill vibes.',
  'Lover of music, deep thoughts, and random trivia.',
  'Here for quick chats and spontaneous connections.',
];

export const ProfileWizardPage: React.FC<ProfileWizardPageProps> = ({ onComplete }) => {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [genderFilter, setGenderFilter] = useState<AvatarGender>('all');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || 'M1');
  const [displayName, setDisplayName] = useState(user?.displayName || `Anonymous #${user?.anonymousNumber || 4821}`);
  const [bio, setBio] = useState(user?.bio || QUICK_BIOS[0]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user?.interests || ['🎮 Gaming', '🎵 Music']);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const filteredAvatars = AVATAR_OPTIONS.filter((a) => {
    if (genderFilter === 'all') return true;
    return a.gender === genderFilter;
  });

  const toggleInterest = (item: string) => {
    if (selectedInterests.includes(item)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== item));
    } else {
      if (selectedInterests.length < 8) {
        setSelectedInterests([...selectedInterests, item]);
      }
    }
  };

  const handleFinish = async () => {
    try {
      setIsSaving(true);
      await updateProfile({
        avatarUrl: selectedAvatar,
        displayName: displayName.trim() || `Anonymous #${user?.anonymousNumber || 4821}`,
        bio: bio.trim(),
        interests: selectedInterests,
      });
      if (user?.id) {
        localStorage.setItem(`nexo_wizard_completed_${user.id}`, 'true');
      }
      localStorage.setItem('nexo_wizard_completed', 'true');
      setIsSaving(false);
      setShowSuccess(true);
    } catch (err) {
      console.error('Failed to complete wizard:', err);
      setIsSaving(false);
      setShowSuccess(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-10 bg-[#FAF8FC] dark:bg-[#0F0B12] max-w-lg mx-auto overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between safe-top mb-4">
        <NexoLogo size="sm" />
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step === s
                  ? 'w-6 bg-[#5B1B66] dark:bg-[#C084FC]'
                  : step > s
                  ? 'w-3 bg-purple-400 dark:bg-purple-700'
                  : 'w-3 bg-purple-200 dark:bg-purple-950'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: CHOOSE AVATAR */}
      {step === 1 && (
        <div className="my-auto py-4 space-y-6 animate-in fade-in slide-in-from-right duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#8B3FA3] dark:text-[#C084FC] uppercase tracking-wider">
              Step 1 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#17131A] dark:text-white mt-1">
              Pick Your Avatar
            </h2>
            <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mt-1">
              Select an illustrated character to represent you anonymously.
            </p>
          </div>

          {/* Active Preview */}
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#8B3FA3] dark:border-[#C084FC] shadow-2xl flex items-center justify-center">
              {renderAvatar(selectedAvatar, 'w-full h-full')}
            </div>
          </div>

          {/* Gender Filter Tabs */}
          <div className="flex p-1 bg-purple-100/60 dark:bg-purple-950/40 rounded-2xl max-w-sm mx-auto">
            {(['all', 'male', 'female', 'normal'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  genderFilter === g
                    ? 'bg-white dark:bg-[#18121C] text-[#5B1B66] dark:text-white shadow-sm'
                    : 'text-[#74707A] dark:text-[#AAA3B0]'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Avatar Grid */}
          <div className="grid grid-cols-4 gap-3 justify-items-center max-h-56 overflow-y-auto p-2">
            {filteredAvatars.map((a) => {
              const isSelected = selectedAvatar === a.id;
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setSelectedAvatar(a.id)}
                  className={`relative w-14 h-14 rounded-full overflow-hidden transition-all btn-press ${
                    isSelected
                      ? 'ring-4 ring-[#8B3FA3] scale-110 shadow-lg'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {a.render('w-full h-full')}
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
      )}

      {/* STEP 2: ANONYMOUS NAME & BIO */}
      {step === 2 && (
        <div className="my-auto py-4 space-y-6 animate-in fade-in slide-in-from-right duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#8B3FA3] dark:text-[#C084FC] uppercase tracking-wider">
              Step 2 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#17131A] dark:text-white mt-1">
              Your Persona
            </h2>
            <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mt-1">
              Choose your public anonymous identity.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2">
                Display Name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={30}
                placeholder="e.g. Anonymous #4821"
                className="w-full px-4 py-3.5 rounded-2xl bg-white dark:bg-[#18121C] border border-purple-200 dark:border-purple-900/60 text-sm font-bold text-[#17131A] dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B3FA3]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2">
                Short Bio
              </label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                maxLength={120}
                className="w-full px-4 py-3 rounded-2xl bg-white dark:bg-[#18121C] border border-purple-200 dark:border-purple-900/60 text-sm text-[#17131A] dark:text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8B3FA3] resize-none"
              />

              {/* Quick suggestions */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {QUICK_BIOS.map((b, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setBio(b)}
                    className="text-[10px] px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/40 text-[#5B1B66] dark:text-[#EEDCF5] border border-purple-100 dark:border-purple-900/50 hover:bg-purple-100"
                  >
                    "{b.slice(0, 30)}..."
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: INTERESTS */}
      {step === 3 && (
        <div className="my-auto py-4 space-y-6 animate-in fade-in slide-in-from-right duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#8B3FA3] dark:text-[#C084FC] uppercase tracking-wider">
              Step 3 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#17131A] dark:text-white mt-1">
              Select Interests
            </h2>
            <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mt-1">
              We use these to connect you with like-minded strangers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 justify-center max-h-60 overflow-y-auto p-2">
            {INTERESTS_LIST.map((item) => {
              const active = selectedInterests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleInterest(item)}
                  className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all btn-press ${
                    active
                      ? 'bg-[#5B1B66] text-white shadow-md scale-105'
                      : 'bg-white dark:bg-[#18121C] text-[#74707A] dark:text-[#AAA3B0] border border-purple-100 dark:border-purple-900/50'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Bottom Navigation Buttons */}
      <div className="flex items-center gap-3 safe-bottom pt-4">
        {step > 1 && (
          <button
            type="button"
            onClick={() => setStep((s) => (s - 1) as any)}
            className="p-4 rounded-nexo-btn border border-purple-200 dark:border-purple-900 text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 transition-colors btn-press"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (step < 3) {
              setStep((s) => (s + 1) as any);
            } else {
              handleFinish();
            }
          }}
          disabled={isSaving}
          className="flex-1 py-4 rounded-nexo-btn font-bold text-sm bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-xl shadow-purple-950/20 flex items-center justify-center gap-2 btn-press"
        >
          {isSaving ? (
            <span>Setting up your profile...</span>
          ) : step === 3 ? (
            <>
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>Complete & Enter NEXO</span>
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Success Pop-up Card Modal */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-[32px] p-6 bg-white dark:bg-[#18121C] border-2 border-purple-200/80 dark:border-purple-900/60 shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-200">
            {/* Top Celebratory Icon */}
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center shadow-inner">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>

            <div>
              <h3 className="text-xl font-black text-[#17131A] dark:text-white">
                Profile Ready!
              </h3>
              <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mt-1">
                Your anonymous persona is created and ready for random chats.
              </p>
            </div>

            {/* Avatar & Display Details */}
            <div className="p-4 rounded-2xl bg-purple-50/70 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/50 flex flex-col items-center">
              <div className="w-20 h-20 rounded-full overflow-hidden border-3 border-[#8B3FA3] shadow-md mb-2 flex items-center justify-center">
                {renderAvatar(selectedAvatar, 'w-full h-full')}
              </div>
              <p className="text-base font-extrabold text-[#17131A] dark:text-white">
                {displayName.trim() || `Anonymous #${user?.anonymousNumber || 4821}`}
              </p>
              <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] line-clamp-2 mt-1 italic">
                "{bio.trim() || 'Just here to meet interesting people.'}"
              </p>
            </div>

            {/* Action Button */}
            <button
              type="button"
              onClick={onComplete}
              className="w-full py-4 rounded-nexo-btn font-extrabold text-sm bg-gradient-to-r from-[#5B1B66] to-[#8B3FA3] text-white shadow-lg shadow-purple-950/30 flex items-center justify-center gap-2 btn-press"
            >
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span>Start Meeting People!</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
