import React from 'react';

export interface AvatarOption {
  id: string;
  name: string;
  render: (className?: string) => React.ReactNode;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'avatar-1',
    name: 'Cosmic Violet',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#8B3FA3" />
        <circle cx="50" cy="46" r="22" fill="#FCD34D" />
        {/* Hair */}
        <path d="M28 42C28 29 38 20 50 20C62 20 72 29 72 42C72 45 68 40 60 38C50 36 40 40 28 42Z" fill="#312E81" />
        {/* Eyes & Smile */}
        <circle cx="43" cy="45" r="2.5" fill="#1E1B4B" />
        <circle cx="57" cy="45" r="2.5" fill="#1E1B4B" />
        <path d="M45 54C48 58 52 58 55 54" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Shirt */}
        <path d="M22 92C26 76 37 72 50 72C63 72 74 76 78 92" fill="#EEDCF5" />
      </svg>
    )
  },
  {
    id: 'avatar-2',
    name: 'Neon Mint',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#20C997" />
        <circle cx="50" cy="47" r="21" fill="#FDE047" />
        {/* Curly hair */}
        <circle cx="36" cy="30" r="10" fill="#3B0764" />
        <circle cx="50" cy="24" r="12" fill="#3B0764" />
        <circle cx="64" cy="30" r="10" fill="#3B0764" />
        {/* Glasses */}
        <rect x="35" y="42" width="12" height="9" rx="3" stroke="#5B1B66" strokeWidth="2" fill="none" />
        <rect x="53" y="42" width="12" height="9" rx="3" stroke="#5B1B66" strokeWidth="2" fill="none" />
        <path d="M47 46H53" stroke="#5B1B66" strokeWidth="2" />
        {/* Smile */}
        <path d="M46 56C48 59 52 59 54 56" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        {/* Hoodie */}
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#5B1B66" />
      </svg>
    )
  },
  {
    id: 'avatar-3',
    name: 'Electric Blue',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#3B82F6" />
        <circle cx="50" cy="46" r="22" fill="#FED7AA" />
        {/* Spiky hair */}
        <path d="M28 38L38 22L48 30L56 18L64 28L72 38C62 34 38 34 28 38Z" fill="#1E293B" />
        <circle cx="43" cy="46" r="2.5" fill="#0F172A" />
        <circle cx="57" cy="46" r="2.5" fill="#0F172A" />
        <path d="M44 55C48 58 52 58 56 55" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        {/* Jacket */}
        <path d="M22 92C26 75 36 72 50 72C64 72 74 75 78 92" fill="#F8FAFC" />
        <path d="M46 72L50 82L54 72" stroke="#CBD5E1" strokeWidth="2" />
      </svg>
    )
  },
  {
    id: 'avatar-4',
    name: 'Sunset Orange',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#F97316" />
        <circle cx="50" cy="48" r="21" fill="#FDE68A" />
        {/* Beanie hat */}
        <path d="M26 42C26 26 36 18 50 18C64 18 74 26 74 42H26Z" fill="#5B1B66" />
        <rect x="24" y="38" width="52" height="7" rx="3.5" fill="#8B3FA3" />
        <circle cx="44" cy="50" r="2.5" fill="#1F2937" />
        <circle cx="56" cy="50" r="2.5" fill="#1F2937" />
        <path d="M46 58C48 61 52 61 54 58" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#3B82F6" />
      </svg>
    )
  },
  {
    id: 'avatar-5',
    name: 'Blush Pink',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#EC4899" />
        <circle cx="50" cy="46" r="21" fill="#FEF08A" />
        {/* Bob hair */}
        <path d="M25 45C25 28 35 22 50 22C65 22 75 28 75 45C75 56 70 65 67 65C64 65 65 48 60 40C55 35 45 35 40 40C35 48 36 65 33 65C30 65 25 56 25 45Z" fill="#4C1D95" />
        <circle cx="43" cy="47" r="2.5" fill="#1F2937" />
        <circle cx="57" cy="47" r="2.5" fill="#1F2937" />
        <path d="M45 56C48 59 52 59 55 56" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#FDF2F8" />
      </svg>
    )
  },
  {
    id: 'avatar-6',
    name: 'Amber Glow',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#EAB308" />
        <circle cx="50" cy="47" r="22" fill="#FCD34D" />
        {/* Wavy hair */}
        <path d="M26 36C30 20 40 18 50 18C60 18 70 20 74 36C70 30 60 26 50 26C40 26 30 30 26 36Z" fill="#18181B" />
        {/* Sunglasses */}
        <path d="M34 43H47V51C47 54 44 56 41 56H37C34 56 34 54 34 51V43Z" fill="#18181B" />
        <path d="M53 43H66V51C66 54 63 56 60 56H56C53 56 53 54 53 51V43Z" fill="#18181B" />
        <path d="M47 46H53" stroke="#18181B" strokeWidth="2" />
        <path d="M46 62C48 64 52 64 54 62" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 76 37 72 50 72C63 72 74 76 78 92" fill="#5B1B66" />
      </svg>
    )
  },
  {
    id: 'avatar-7',
    name: 'Teal Dream',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#14B8A6" />
        <circle cx="50" cy="46" r="21" fill="#FDE047" />
        {/* Top knot bun */}
        <circle cx="50" cy="18" r="9" fill="#0F172A" />
        <path d="M27 40C27 26 37 23 50 23C63 23 73 26 73 40C68 34 58 32 50 32C42 32 32 34 27 40Z" fill="#0F172A" />
        <circle cx="43" cy="46" r="2.5" fill="#0F172A" />
        <circle cx="57" cy="46" r="2.5" fill="#0F172A" />
        <path d="M45 55C48 58 52 58 55 55" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#CCFBF1" />
      </svg>
    )
  },
  {
    id: 'avatar-8',
    name: 'Deep Twilight',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#5B1B66" />
        <circle cx="50" cy="47" r="22" fill="#FED7AA" />
        {/* Side swept hair */}
        <path d="M26 35C30 20 45 18 58 20C68 22 74 30 74 44C66 32 54 28 40 32C30 35 27 42 26 44V35Z" fill="#F43F5E" />
        <circle cx="43" cy="48" r="2.5" fill="#18181B" />
        <circle cx="57" cy="48" r="2.5" fill="#18181B" />
        <path d="M45 58C48 61 52 61 55 58" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#20C997" />
      </svg>
    )
  },
  {
    id: 'avatar-9',
    name: 'Emerald Spark',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#10B981" />
        <circle cx="50" cy="46" r="22" fill="#FED7AA" />
        <path d="M25 40C27 25 38 18 50 18C62 18 73 25 75 40C68 35 58 32 50 32C42 32 32 35 25 40Z" fill="#4B5563" />
        <circle cx="43" cy="46" r="2.5" fill="#111827" />
        <circle cx="57" cy="46" r="2.5" fill="#111827" />
        <path d="M46 56C48 59 52 59 54 56" stroke="#111827" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#065F46" />
      </svg>
    )
  },
  {
    id: 'avatar-10',
    name: 'Indigo Star',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#6366F1" />
        <circle cx="50" cy="47" r="21" fill="#FDE047" />
        <path d="M28 32C35 20 48 18 60 22C68 25 72 32 72 40C64 32 52 30 40 34C32 37 29 42 28 42V32Z" fill="#1E1B4B" />
        <circle cx="44" cy="48" r="2.5" fill="#1E1B4B" />
        <circle cx="56" cy="48" r="2.5" fill="#1E1B4B" />
        <path d="M46 57C48 60 52 60 54 57" stroke="#1E1B4B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 77 36 73 50 73C64 73 74 77 78 92" fill="#E0E7FF" />
      </svg>
    )
  },
  {
    id: 'avatar-11',
    name: 'Cyber Lavender',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#A855F7" />
        <circle cx="50" cy="46" r="22" fill="#FCD34D" />
        <path d="M26 38C29 22 40 18 50 18C60 18 71 22 74 38C66 32 56 30 50 30C44 30 34 32 26 38Z" fill="#3B0764" />
        {/* Round glasses */}
        <circle cx="42" cy="46" r="6" stroke="#3B0764" strokeWidth="2" fill="none" />
        <circle cx="58" cy="46" r="6" stroke="#3B0764" strokeWidth="2" fill="none" />
        <path d="M48 46H52" stroke="#3B0764" strokeWidth="2" />
        <path d="M46 58C48 61 52 61 54 58" stroke="#3B0764" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M22 92C26 76 37 72 50 72C63 72 74 76 78 92" fill="#FAF5FF" />
      </svg>
    )
  },
  {
    id: 'avatar-12',
    name: 'Crimson Moon',
    render: (className = 'w-12 h-12') => (
      <svg viewBox="0 0 100 100" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="50" r="50" fill="#E11D48" />
        <circle cx="50" cy="47" r="22" fill="#FED7AA" />
        <path d="M28 28C38 18 55 18 65 24C73 29 74 38 74 44C66 36 55 32 44 34C34 36 30 42 28 42V28Z" fill="#18181B" />
        <circle cx="43" cy="47" r="2.5" fill="#18181B" />
        <circle cx="57" cy="47" r="2.5" fill="#18181B" />
        <path d="M45 56C48 59 52 59 55 56" stroke="#18181B" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M20 94C24 78 35 73 50 73C65 73 76 78 80 94" fill="#881337" />
      </svg>
    )
  },
];

export function renderAvatar(avatarId: string, className?: string) {
  const match = AVATAR_OPTIONS.find(a => a.id === avatarId) || AVATAR_OPTIONS[0];
  return match.render(className);
}
