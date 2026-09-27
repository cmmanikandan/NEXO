import React from 'react';

export type AvatarGender = 'all' | 'male' | 'female';

export interface AvatarOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  render: (className?: string) => React.ReactNode;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  // --- MALE AVATARS ---
  {
    id: 'male-1',
    name: 'Alex',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B3FA3" />
            <stop offset="100%" stopColor="#5B1B66" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m1)" />
        {/* Neck & Face */}
        <rect x="42" y="58" width="16" height="18" rx="4" fill="#F8D7BE" />
        <circle cx="50" cy="46" r="22" fill="#F8D7BE" />
        {/* Cool modern undercut hair */}
        <path d="M28 42C28 26 38 18 52 18C64 18 72 24 72 36C68 34 60 32 50 32C38 32 30 38 28 42Z" fill="#1E1B4B" />
        <path d="M72 36C72 40 70 46 68 48C66 42 66 38 72 36Z" fill="#1E1B4B" />
        {/* Ears */}
        <circle cx="28" cy="46" r="4.5" fill="#F8D7BE" />
        <circle cx="72" cy="46" r="4.5" fill="#F8D7BE" />
        {/* Eyes & Eyebrows */}
        <path d="M37 38H45" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M55 38H63" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="41" cy="44" r="2.5" fill="#1E1B4B" />
        <circle cx="59" cy="44" r="2.5" fill="#1E1B4B" />
        {/* Smile */}
        <path d="M44 54C47 57 53 57 56 54" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Denim jacket */}
        <path d="M18 92C22 74 34 70 50 70C66 70 78 74 82 92" fill="#2563EB" />
        <path d="M43 70L50 82L57 70" stroke="#1D4ED8" strokeWidth="2" fill="none" />
      </svg>
    ),
  },
  {
    id: 'male-2',
    name: 'Liam',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#20C997" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m2)" />
        <circle cx="50" cy="47" r="21" fill="#FCD34D" />
        {/* Curly fade */}
        <circle cx="36" cy="28" r="9" fill="#27272A" />
        <circle cx="48" cy="22" r="11" fill="#27272A" />
        <circle cx="62" cy="27" r="9" fill="#27272A" />
        {/* Modern wire glasses */}
        <rect x="35" y="42" width="12" height="9" rx="3" stroke="#18181B" strokeWidth="2" fill="none" />
        <rect x="53" y="42" width="12" height="9" rx="3" stroke="#18181B" strokeWidth="2" fill="none" />
        <path d="M47 46H53" stroke="#18181B" strokeWidth="2" />
        {/* Smile */}
        <path d="M46 56C48 59 52 59 54 56" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Emerald crewneck */}
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#065F46" />
      </svg>
    ),
  },
  {
    id: 'male-3',
    name: 'Noah',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m3)" />
        <circle cx="50" cy="46" r="22" fill="#FED7AA" />
        {/* Spiky gamer hair */}
        <path d="M27 38L37 20L48 29L57 16L65 27L73 38C63 33 37 33 27 38Z" fill="#18181B" />
        {/* Gaming Headphones band */}
        <path d="M24 46C24 28 36 22 50 22C64 22 76 28 76 46" stroke="#E11D48" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <rect x="22" y="42" width="6" height="12" rx="3" fill="#E11D48" />
        <rect x="72" y="42" width="6" height="12" rx="3" fill="#E11D48" />
        {/* Eyes & Smile */}
        <circle cx="43" cy="46" r="2.5" fill="#0F172A" />
        <circle cx="57" cy="46" r="2.5" fill="#0F172A" />
        <path d="M44 55C48 58 52 58 56 55" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Dark hoodie */}
        <path d="M20 94C24 77 35 73 50 73C65 73 76 77 80 94" fill="#0F172A" />
      </svg>
    ),
  },
  {
    id: 'male-4',
    name: 'Ethan',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m4" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#C2410C" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m4)" />
        <circle cx="50" cy="48" r="21" fill="#FDE68A" />
        {/* Beanie hat */}
        <path d="M26 42C26 26 36 18 50 18C64 18 74 26 74 42H26Z" fill="#5B1B66" />
        <rect x="24" y="38" width="52" height="7" rx="3.5" fill="#8B3FA3" />
        {/* Small silver hoop earring */}
        <circle cx="28" cy="51" r="2.5" stroke="#E2E8F0" strokeWidth="1.5" fill="none" />
        <circle cx="44" cy="50" r="2.5" fill="#1F2937" />
        <circle cx="56" cy="50" r="2.5" fill="#1F2937" />
        <path d="M46 58C48 61 52 61 54 58" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#1E293B" />
      </svg>
    ),
  },
  {
    id: 'male-5',
    name: 'Lucas',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m5" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m5)" />
        <circle cx="50" cy="47" r="21" fill="#FCD34D" />
        {/* Classic side-part hair */}
        <path d="M28 36C34 22 46 19 60 21C68 23 72 30 72 38C62 32 48 30 38 33C32 35 29 39 28 36Z" fill="#3B0764" />
        <circle cx="44" cy="48" r="2.5" fill="#1E1B4B" />
        <circle cx="56" cy="48" r="2.5" fill="#1E1B4B" />
        <path d="M46 57C48 60 52 60 54 57" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Lavender sweater */}
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#EEDCF5" />
      </svg>
    ),
  },
  {
    id: 'male-6',
    name: 'Marcus',
    gender: 'male',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-m6" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="100%" stopColor="#0F766E" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-m6)" />
        <circle cx="50" cy="47" r="22" fill="#9A3412" />
        {/* Buzzcut */}
        <path d="M28 42C28 28 37 20 50 20C63 20 72 28 72 42C67 36 57 34 50 34C43 34 33 36 28 42Z" fill="#18181B" />
        {/* Subtle beard stubble */}
        <path d="M38 52C38 60 44 64 50 64C56 64 62 60 62 52" stroke="#18181B" strokeWidth="2" strokeDasharray="2 2" fill="none" />
        <circle cx="43" cy="46" r="2.5" fill="#FEF08A" />
        <circle cx="57" cy="46" r="2.5" fill="#FEF08A" />
        <path d="M45 56C48 59 52 59 55 56" stroke="#FEF08A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#5B1B66" />
      </svg>
    ),
  },

  // --- FEMALE AVATARS ---
  {
    id: 'female-1',
    name: 'Maya',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EC4899" />
            <stop offset="100%" stopColor="#8B3FA3" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f1)" />
        <circle cx="50" cy="46" r="21" fill="#FEF08A" />
        {/* Chic rounded bob hair */}
        <path d="M24 45C24 28 35 21 50 21C65 21 76 28 76 45C76 56 71 65 67 65C64 65 65 48 60 40C55 35 45 35 40 40C35 48 36 65 33 65C29 65 24 56 24 45Z" fill="#3B0764" />
        {/* Eyes & Lashes */}
        <path d="M37 42C39 40 43 40 45 42" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M55 42C57 40 61 40 63 42" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="41" cy="46" r="2.5" fill="#1F2937" />
        <circle cx="59" cy="46" r="2.5" fill="#1F2937" />
        {/* Blush cheeks */}
        <circle cx="36" cy="51" r="3.5" fill="#F43F5E" opacity="0.4" />
        <circle cx="64" cy="51" r="3.5" fill="#F43F5E" opacity="0.4" />
        {/* Smile */}
        <path d="M46 55C48 58 52 58 54 55" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        {/* Lavender top */}
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#FAF5FF" />
      </svg>
    ),
  },
  {
    id: 'female-2',
    name: 'Chloe',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F43F5E" />
            <stop offset="100%" stopColor="#BE123C" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f2)" />
        <circle cx="50" cy="47" r="21" fill="#FDE047" />
        {/* Top high messy bun */}
        <circle cx="50" cy="18" r="10" fill="#18181B" />
        <path d="M27 40C27 26 37 23 50 23C63 23 73 26 73 40C68 34 58 32 50 32C42 32 32 34 27 40Z" fill="#18181B" />
        {/* Side strands */}
        <path d="M27 40C26 48 28 58 30 62" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
        <path d="M73 40C74 48 72 58 70 62" stroke="#18181B" strokeWidth="3" strokeLinecap="round" />
        {/* Glasses */}
        <circle cx="42" cy="46" r="6" stroke="#18181B" strokeWidth="2" fill="none" />
        <circle cx="58" cy="46" r="6" stroke="#18181B" strokeWidth="2" fill="none" />
        <path d="M48 46H52" stroke="#18181B" strokeWidth="2" />
        <path d="M46 58C48 61 52 61 54 58" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#5B1B66" />
      </svg>
    ),
  },
  {
    id: 'female-3',
    name: 'Sophia',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f3" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#7E22CE" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f3)" />
        <circle cx="50" cy="46" r="22" fill="#FED7AA" />
        {/* Long wavy pastel violet hair */}
        <path d="M24 38C28 20 40 18 50 18C62 18 74 20 76 38C78 50 76 68 74 76C70 64 68 45 60 38C52 32 40 34 34 40C28 47 28 66 26 76C24 68 22 50 24 38Z" fill="#4C1D95" />
        {/* Gold hoop earrings */}
        <circle cx="27" cy="50" r="3.5" stroke="#F59E0B" strokeWidth="2" fill="none" />
        <circle cx="73" cy="50" r="3.5" stroke="#F59E0B" strokeWidth="2" fill="none" />
        <circle cx="43" cy="46" r="2.5" fill="#18181B" />
        <circle cx="57" cy="46" r="2.5" fill="#18181B" />
        <path d="M45 56C48 59 52 59 55 56" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#20C997" />
      </svg>
    ),
  },
  {
    id: 'female-4',
    name: 'Zoe',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f4" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#0E7490" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f4)" />
        <circle cx="50" cy="48" r="21" fill="#FDE68A" />
        {/* Playful dual space buns */}
        <circle cx="28" cy="24" r="10" fill="#312E81" />
        <circle cx="72" cy="24" r="10" fill="#312E81" />
        <path d="M28 40C30 26 40 24 50 24C60 24 70 26 72 40C64 34 56 32 50 32C44 32 36 34 28 40Z" fill="#312E81" />
        <circle cx="43" cy="48" r="2.5" fill="#1E1B4B" />
        <circle cx="57" cy="48" r="2.5" fill="#1E1B4B" />
        <path d="M45 57C48 60 52 60 55 57" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#E0E7FF" />
      </svg>
    ),
  },
  {
    id: 'female-5',
    name: 'Emma',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f5" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#10B981" />
            <stop offset="100%" stopColor="#047857" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f5)" />
        <circle cx="50" cy="46" r="22" fill="#FED7AA" />
        {/* Side braid */}
        <path d="M28 28C38 18 55 18 65 24C73 29 74 38 74 44C66 36 55 32 44 34C34 36 30 42 28 42V28Z" fill="#78350F" />
        <path d="M28 42C26 52 28 64 32 74" stroke="#78350F" strokeWidth="6" strokeLinecap="round" />
        <circle cx="43" cy="47" r="2.5" fill="#18181B" />
        <circle cx="57" cy="47" r="2.5" fill="#18181B" />
        <path d="M45 56C48 59 52 59 55 56" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#881337" />
      </svg>
    ),
  },
  {
    id: 'female-6',
    name: 'Harper',
    gender: 'female',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bg-f6" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="50" fill="url(#bg-f6)" />
        <circle cx="50" cy="47" r="22" fill="#FCD34D" />
        {/* Trendy pixie cut */}
        <path d="M26 36C30 20 42 17 54 18C64 19 74 24 74 38C68 32 58 30 46 32C34 34 29 40 26 36Z" fill="#18181B" />
        {/* Chic dark sunglasses */}
        <path d="M34 43H47V51C47 54 44 56 41 56H37C34 56 34 54 34 51V43Z" fill="#18181B" />
        <path d="M53 43H66V51C66 54 63 56 60 56H56C53 56 53 54 53 51V43Z" fill="#18181B" />
        <path d="M47 46H53" stroke="#18181B" strokeWidth="2" />
        <path d="M46 62C48 64 52 64 54 62" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 76 37 72 50 72C63 72 74 76 78 92" fill="#5B1B66" />
      </svg>
    ),
  },
];

export function renderAvatar(avatarId: string, className?: string) {
  const match = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  return match.render(className);
}

export function getAvatarGender(avatarId: string): 'male' | 'female' {
  const match = AVATAR_OPTIONS.find((a) => a.id === avatarId);
  return match?.gender || 'male';
}
