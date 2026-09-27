import React, { useState } from 'react';

export type AvatarGender = 'all' | 'male' | 'female' | 'normal';

export interface AvatarOption {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'normal';
  imageUrl: string;
  bgColor: string;
  render: (className?: string) => React.ReactNode;
}

export const AvatarImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  bgColor?: string;
}> = ({ src, alt, className = 'w-12 h-12', bgColor = '#8b3fa3' }) => {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`${className} rounded-full flex items-center justify-center text-white select-none shrink-0 shadow-inner`}
        style={{ backgroundColor: bgColor }}
        aria-label={alt}
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-3/5 h-3/5">
          <circle cx="18" cy="13" r="7" fill="white" fillOpacity="0.95" />
          <path
            d="M6 31C6 25.5 11.5 22 18 22C24.5 22 30 25.5 30 31"
            stroke="white"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div className={`${className} rounded-full overflow-hidden flex items-center justify-center shrink-0 relative`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover object-center rounded-full select-none pointer-events-none scale-[1.42] transform transition-transform duration-200"
        loading="lazy"
        onError={() => setHasError(true)}
      />
    </div>
  );
};

export const AVATAR_OPTIONS: AvatarOption[] = [
  // --- MALE AVATARS (M1 - M5) ---
  {
    id: 'M1',
    name: 'Male 1',
    gender: 'male',
    bgColor: '#17131A',
    imageUrl: '/avatars/M1.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/M1.jpg" alt="Male 1" className={className} bgColor="#17131A" />
    ),
  },
  {
    id: 'M2',
    name: 'Male 2',
    gender: 'male',
    bgColor: '#20C997',
    imageUrl: '/avatars/M2.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/M2.jpg" alt="Male 2" className={className} bgColor="#20C997" />
    ),
  },
  {
    id: 'M3',
    name: 'Male 3',
    gender: 'male',
    bgColor: '#3B82F6',
    imageUrl: '/avatars/M3.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/M3.jpg" alt="Male 3" className={className} bgColor="#3B82F6" />
    ),
  },
  {
    id: 'M4',
    name: 'Male 4',
    gender: 'male',
    bgColor: '#F97316',
    imageUrl: '/avatars/M4.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/M4.jpg" alt="Male 4" className={className} bgColor="#F97316" />
    ),
  },
  {
    id: 'M5',
    name: 'Male 5',
    gender: 'male',
    bgColor: '#8B3FA3',
    imageUrl: '/avatars/M5.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/M5.jpg" alt="Male 5" className={className} bgColor="#8B3FA3" />
    ),
  },

  // --- FEMALE AVATARS (F1 - F4) ---
  {
    id: 'F1',
    name: 'Female 1',
    gender: 'female',
    bgColor: '#4B6B4E',
    imageUrl: '/avatars/F1.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/F1.jpg" alt="Female 1" className={className} bgColor="#4B6B4E" />
    ),
  },
  {
    id: 'F2',
    name: 'Female 2',
    gender: 'female',
    bgColor: '#EC4899',
    imageUrl: '/avatars/F2.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/F2.jpg" alt="Female 2" className={className} bgColor="#EC4899" />
    ),
  },
  {
    id: 'F3',
    name: 'Female 3',
    gender: 'female',
    bgColor: '#A855F7',
    imageUrl: '/avatars/F3.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/F3.jpg" alt="Female 3" className={className} bgColor="#A855F7" />
    ),
  },
  {
    id: 'F4',
    name: 'Female 4',
    gender: 'female',
    bgColor: '#06B6D4',
    imageUrl: '/avatars/F4.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/F4.jpg" alt="Female 4" className={className} bgColor="#06B6D4" />
    ),
  },

  // --- NORMAL / NEUTRAL AVATARS (E1 - E3) ---
  {
    id: 'E1',
    name: 'Normal 1',
    gender: 'normal',
    bgColor: '#8B5CF6',
    imageUrl: '/avatars/E1.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/E1.jpg" alt="Normal 1" className={className} bgColor="#8B5CF6" />
    ),
  },
  {
    id: 'E2',
    name: 'Normal 2',
    gender: 'normal',
    bgColor: '#6366F1',
    imageUrl: '/avatars/E2.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/E2.jpg" alt="Normal 2" className={className} bgColor="#6366F1" />
    ),
  },
  {
    id: 'E3',
    name: 'Normal 3',
    gender: 'normal',
    bgColor: '#10B981',
    imageUrl: '/avatars/E3.jpg',
    render: (className = 'w-12 h-12') => (
      <AvatarImage src="/avatars/E3.jpg" alt="Normal 3" className={className} bgColor="#10B981" />
    ),
  },
];

// Complete alias map ensuring all variations & legacy IDs seamlessly map to 3D avatars
const AVATAR_ALIASES: Record<string, string> = {
  m1: 'M1',
  m2: 'M2',
  m3: 'M3',
  m4: 'M4',
  m5: 'M5',
  f1: 'F1',
  f2: 'F2',
  f3: 'F3',
  f4: 'F4',
  e1: 'E1',
  e2: 'E2',
  e3: 'E3',
  'male-1': 'M1',
  'male-2': 'M2',
  'male-3': 'M3',
  'male-4': 'M4',
  'male-5': 'M5',
  'male-6': 'M1',
  'female-1': 'F1',
  'female-2': 'F2',
  'female-3': 'F3',
  'female-4': 'F4',
  'female-5': 'F1',
  'female-6': 'F2',
  'avatar-1': 'M1',
  'avatar-2': 'F1',
  'avatar-3': 'M2',
  'avatar-4': 'F2',
  'avatar-5': 'M3',
  'avatar-6': 'E1',
  'avatar-7': 'E2',
  'avatar-8': 'E3',
  'avatar-9': 'M4',
  'avatar-10': 'F3',
  'avatar-11': 'M5',
  'avatar-12': 'F4',
};

export function resolveAvatarId(id: string): string {
  if (!id) return 'M1';
  const lower = id.toLowerCase();
  if (AVATAR_ALIASES[lower]) return AVATAR_ALIASES[lower];
  if (AVATAR_ALIASES[id]) return AVATAR_ALIASES[id];
  const found = AVATAR_OPTIONS.find((a) => a.id.toLowerCase() === lower);
  if (found) return found.id;
  return 'M1';
}

export function renderAvatar(avatarId: string, className = 'w-12 h-12') {
  const resolvedId = resolveAvatarId(avatarId);
  const match = AVATAR_OPTIONS.find((a) => a.id === resolvedId) || AVATAR_OPTIONS[0];
  return match.render(className);
}

export function getAvatarGender(avatarId: string): 'male' | 'female' | 'normal' {
  const resolvedId = resolveAvatarId(avatarId);
  const match = AVATAR_OPTIONS.find((a) => a.id === resolvedId);
  return match?.gender || 'male';
}
