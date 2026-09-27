import React from 'react';

export type AvatarGender = 'all' | 'male' | 'female';

export interface AvatarOption {
  id: string;
  name: string;
  gender: 'male' | 'female';
  imageUrl: string;
  render: (className?: string) => React.ReactNode;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  // --- MALE AVATARS ---
  {
    id: 'male-1',
    name: 'Alex',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex&backgroundColor=8b3fa3',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Alex&backgroundColor=8b3fa3"
        alt="Alex"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'male-2',
    name: 'Liam',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Liam&backgroundColor=20c997',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Liam&backgroundColor=20c997"
        alt="Liam"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'male-3',
    name: 'Noah',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Noah&backgroundColor=3b82f6',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Noah&backgroundColor=3b82f6"
        alt="Noah"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'male-4',
    name: 'Ethan',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Ethan&backgroundColor=f97316',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Ethan&backgroundColor=f97316"
        alt="Ethan"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'male-5',
    name: 'Lucas',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Lucas&backgroundColor=6366f1',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Lucas&backgroundColor=6366f1"
        alt="Lucas"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'male-6',
    name: 'Marcus',
    gender: 'male',
    imageUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Marcus&backgroundColor=14b8a6',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/adventurer/svg?seed=Marcus&backgroundColor=14b8a6"
        alt="Marcus"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },

  // --- FEMALE AVATARS ---
  {
    id: 'female-1',
    name: 'Maya',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Maya&backgroundColor=ec4899',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Maya&backgroundColor=ec4899"
        alt="Maya"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'female-2',
    name: 'Chloe',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Chloe&backgroundColor=f43f5e',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Chloe&backgroundColor=f43f5e"
        alt="Chloe"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'female-3',
    name: 'Sophia',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Sophia&backgroundColor=a855f7',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Sophia&backgroundColor=a855f7"
        alt="Sophia"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'female-4',
    name: 'Zoe',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Zoe&backgroundColor=06b6d4',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Zoe&backgroundColor=06b6d4"
        alt="Zoe"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'female-5',
    name: 'Emma',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Emma&backgroundColor=10b981',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Emma&backgroundColor=10b981"
        alt="Emma"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
  {
    id: 'female-6',
    name: 'Harper',
    gender: 'female',
    imageUrl: 'https://api.dicebear.com/7.x/lorelei/svg?seed=Harper&backgroundColor=eab308',
    render: (className = 'w-12 h-12') => (
      <img
        src="https://api.dicebear.com/7.x/lorelei/svg?seed=Harper&backgroundColor=eab308"
        alt="Harper"
        className={`${className} object-cover rounded-full`}
        loading="lazy"
      />
    ),
  },
];

export function renderAvatar(avatarId: string, className = 'w-12 h-12') {
  const match = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  return match.render(className);
}

export function getAvatarGender(avatarId: string): 'male' | 'female' {
  const match = AVATAR_OPTIONS.find((a) => a.id === avatarId);
  return match?.gender || 'male';
}
