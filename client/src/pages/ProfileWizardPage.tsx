import React, { useState } from 'react';
import { AVATAR_OPTIONS, renderAvatar, AvatarGender } from '../lib/avatars';
import { useAuthStore } from '../store/useAuthStore';
import { Sparkles, ArrowRight, ArrowLeft, Check, AlertCircle } from 'lucide-react';
import { RConnectLogo } from '../components/common/RConnectLogo';
import { OrangeBlastEffect } from '../components/common/OrangeBlastEffect';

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
  'Night owl looking for good conversations & chill vibes.',
  'Lover of music, deep thoughts, and random trivia.',
  'Here for quick chats and spontaneous connections.',
  'Curious mind eager to exchange perspectives and stories.',
];

export const ProfileWizardPage: React.FC<ProfileWizardPageProps> = ({ onComplete }) => {
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [genderFilter, setGenderFilter] = useState<AvatarGender>('all');
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarUrl || 'M1');
  const [displayName, setDisplayName] = useState(user?.displayName || `Anonymous #${user?.anonymousNumber || 4821}`);
  const [bio, setBio] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const filteredAvatars = AVATAR_OPTIONS.filter((a) => {
    if (genderFilter === 'all') return true;
    return a.gender === genderFilter;
  });

  const toggleInterest = (item: string) => {
    setValidationError(null);
    if (selectedInterests.includes(item)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== item));
    } else {
      if (selectedInterests.length < 8) {
        setSelectedInterests([...selectedInterests, item]);
      }
    }
  };

  const handleNextStep = () => {
    setValidationError(null);
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (!displayName.trim() || displayName.trim().length < 2) {
        setValidationError('Please enter a display name (at least 2 characters).');
        return;
      }
      if (!bio.trim() || bio.trim().length < 5) {
        setValidationError('Please enter your bio (at least 5 characters) or choose a suggestion below.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (selectedInterests.length === 0) {
        setValidationError('Please select at least 1 interest to help match you with like-minded people.');
        return;
      }
      handleFinish();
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
    <div className="fixed inset-0 z-50 flex flex-col justify-between p-5 sm:p-8 bg-[#FFFAF8] dark:bg-[#0F0F10] text-[#171717] dark:text-[#F5F5F5] max-w-lg mx-auto overflow-y-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between safe-top mb-4">
        <RConnectLogo size="sm" />
        <div className="flex items-center gap-1.5">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                step === s
                  ? 'w-6 bg-[#FF5A36]'
                  : step > s
                  ? 'w-3 bg-[#FF5A36]/60'
                  : 'w-3 bg-[#EDE7E3] dark:bg-[#2A2A2D]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* STEP 1: CHOOSE AVATAR */}
      {step === 1 && (
        <div className="my-auto py-2 space-y-5 animate-in fade-in duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#FF5A36] uppercase tracking-wider">
              Step 1 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mt-1">
              Pick Your Avatar
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
              Select an illustrated character to represent you.
            </p>
          </div>

          {/* Active Preview */}
          <div className="flex justify-center">
            <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-[#FF5A36] shadow-md flex items-center justify-center bg-white dark:bg-[#19191B]">
              {renderAvatar(selectedAvatar, 'w-full h-full')}
            </div>
          </div>

          {/* Gender Filter Tabs */}
          <div className="flex p-1 bg-[#FFF0EB] dark:bg-[#19191B] border border-[#FFE3DB] dark:border-[#2A2A2D] rounded-xl max-w-xs mx-auto">
            {(['all', 'male', 'female', 'normal'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGenderFilter(g)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                  genderFilter === g
                    ? 'bg-[#FF5A36] text-white shadow-xs'
                    : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {/* Avatar Grid */}
          <div className="grid grid-cols-4 gap-3 justify-items-center max-h-64 overflow-y-auto p-2">
            {filteredAvatars.map((a) => {
              const isSelected = selectedAvatar === a.id;
              return (
                <button
                  type="button"
                  key={a.id}
                  onClick={() => setSelectedAvatar(a.id)}
                  className={`relative w-14 h-14 rounded-full overflow-hidden transition-all btn-press flex items-center justify-center ${
                    isSelected
                      ? 'ring-3 ring-[#FF5A36] ring-offset-2 dark:ring-offset-[#0F0F10] scale-105'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                >
                  {a.render('w-full h-full')}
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
      )}

      {/* STEP 2: ANONYMOUS NAME & BIO */}
      {step === 2 && (
        <div className="my-auto py-2 space-y-4 animate-in fade-in duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#FF5A36] uppercase tracking-wider">
              Step 2 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mt-1">
              Your Persona
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
              Choose your public display name and write a brief bio.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
                  Display Name <span className="text-rose-500">*</span>
                </label>
                <span className="text-[11px] font-semibold text-[#737373]">
                  {displayName.length}/30
                </span>
              </div>
              <input
                type="text"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  setValidationError(null);
                }}
                maxLength={30}
                placeholder="e.g. StarGazer, VelvetEcho"
                className="w-full px-4 py-3 rounded-r-input bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm font-semibold text-[#171717] dark:text-[#F5F5F5] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider">
                  Bio <span className="text-rose-500">*</span>
                </label>
                <span className={`text-[11px] font-semibold ${bio.trim().length < 5 ? 'text-amber-500' : 'text-emerald-500'}`}>
                  {bio.trim().length < 5 ? 'min 5 chars' : `${bio.length}/120`}
                </span>
              </div>
              <textarea
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value);
                  setValidationError(null);
                }}
                rows={3}
                maxLength={120}
                placeholder="Write a short intro about yourself..."
                className="w-full px-4 py-3 rounded-r-input bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] text-sm text-[#171717] dark:text-[#F5F5F5] shadow-xs focus:outline-none focus:ring-2 focus:ring-[#FF5A36] resize-none"
              />

              {/* Quick suggestions */}
              <div className="mt-2">
                <p className="text-[11px] font-semibold text-[#737373] dark:text-[#A1A1AA] mb-1.5">
                  Or pick a suggestion:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_BIOS.map((b, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setBio(b);
                        setValidationError(null);
                      }}
                      className="text-[11px] px-3 py-1.5 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] dark:text-[#FFE3DB] border border-[#FFE3DB] dark:border-[#2A2A2D] hover:bg-[#FFE3DB] transition-colors text-left"
                    >
                      "{b.slice(0, 32)}..."
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: INTERESTS */}
      {step === 3 && (
        <div className="my-auto py-2 space-y-4 animate-in fade-in duration-200">
          <div className="text-center">
            <span className="text-xs font-bold text-[#FF5A36] uppercase tracking-wider">
              Step 3 of 3
            </span>
            <h2 className="text-2xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mt-1">
              Select Your Interests
            </h2>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
              Pick 1 to 8 topics you enjoy talking about.
            </p>
            <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-[#FFF0EB] dark:bg-[#19191B] border border-[#FFE3DB] dark:border-[#2A2A2D] text-[11px] font-bold text-[#FF5A36]">
              <span>Selected: {selectedInterests.length}/8</span>
              {selectedInterests.length === 0 && (
                <span className="text-rose-500">(at least 1 required)</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-center max-h-56 overflow-y-auto p-2">
            {INTERESTS_LIST.map((item) => {
              const active = selectedInterests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleInterest(item)}
                  className={`px-3.5 py-2 rounded-full text-xs font-semibold transition-all btn-press ${
                    active
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'bg-white dark:bg-[#19191B] text-[#737373] dark:text-[#A1A1AA] border border-[#EDE7E3] dark:border-[#2A2A2D] hover:border-[#FF5A36]/40'
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Validation Alert */}
      {validationError && (
        <div className="p-3 mb-2 rounded-r-card bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Bottom Navigation Buttons */}
      <div className="flex items-center gap-3 safe-bottom pt-2">
        {step > 1 && (
          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              setStep((s) => (s - 1) as any);
            }}
            className="p-3.5 rounded-r-btn border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] transition-colors btn-press"
            aria-label="Previous step"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}

        <button
          type="button"
          onClick={handleNextStep}
          disabled={isSaving}
          className="flex-1 py-4 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-all shadow-md shadow-[#FF5A36]/25 flex items-center justify-center gap-2 btn-press"
        >
          {isSaving ? (
            <span>Setting up profile...</span>
          ) : step === 3 ? (
            <>
              <span>Get Started</span>
              <ArrowRight className="w-4 h-4" />
            </>
          ) : (
            <>
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Success Modal & Orange Blast Effect */}
      {showSuccess && (
        <>
          <OrangeBlastEffect />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-[24px] p-6 bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#FFF0EB] dark:bg-[#2A2A2D] text-[#FF5A36] mx-auto flex items-center justify-center shadow-xs">
              <Check className="w-7 h-7 stroke-[3]" />
            </div>

            <div>
              <h3 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5] tracking-tight">
                Profile Ready!
              </h3>
              <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mt-1">
                Your anonymous persona is ready for random chats.
              </p>
            </div>

            <div className="p-4 rounded-r-card bg-[#FFFAF8] dark:bg-[#222225] border border-[#EDE7E3] dark:border-[#2A2A2D] flex flex-col items-center">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#FF5A36] shadow-xs mb-2">
                {renderAvatar(selectedAvatar, 'w-full h-full')}
              </div>
              <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">
                {displayName.trim() || `Anonymous #${user?.anonymousNumber || 4821}`}
              </p>
              <p className="text-xs text-[#737373] dark:text-[#A1A1AA] line-clamp-2 mt-0.5 italic">
                "{bio.trim()}"
              </p>
            </div>

            <button
              type="button"
              onClick={onComplete}
              className="w-full py-3.5 rounded-r-btn font-bold text-sm bg-[#FF5A36] hover:bg-[#E94727] text-white shadow-md shadow-[#FF5A36]/20 flex items-center justify-center gap-2 btn-press"
            >
              <span>Start Meeting People</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        </>
      )}
    </div>
  );
};

export default ProfileWizardPage;
