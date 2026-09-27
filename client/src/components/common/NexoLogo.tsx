import React from 'react';
import { cn } from '../../lib/utils';

interface NexoLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  pulse?: boolean;
  className?: string;
  variant?: 'default' | 'white' | 'dark';
}

export const NexoLogo: React.FC<NexoLogoProps> = ({
  size = 'md',
  showWordmark = true,
  pulse = false,
  className,
  variant = 'default',
}) => {
  const sizeMap = {
    sm: { icon: 'w-6 h-6', text: 'text-lg tracking-wider' },
    md: { icon: 'w-9 h-9', text: 'text-2xl font-bold tracking-tight' },
    lg: { icon: 'w-14 h-14', text: 'text-3xl font-extrabold tracking-tight' },
    xl: { icon: 'w-20 h-20', text: 'text-4xl font-extrabold tracking-tight' },
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      {/* NEXO Geometric Abstract Connected-Node Symbol */}
      <div className={cn('relative flex items-center justify-center shrink-0', pulse && 'animate-pulse-subtle')}>
        <img
          src="/logo.png"
          alt="NEXO"
          className={cn(
            'object-contain rounded-2xl select-none pointer-events-none transition-transform',
            sizeMap[size].icon,
            pulse && 'scale-105'
          )}
          onError={(e) => {
            // Fallback SVG if image not rendered
            e.currentTarget.style.display = 'none';
          }}
        />
        {/* Vector SVG Backup to ensure crisp rendering at all sizes */}
        <svg
          viewBox="0 0 100 100"
          className={cn(sizeMap[size].icon, 'hidden [&:only-child]:block')}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="100" height="100" rx="28" fill="#5B1B66" />
          {/* Connected Nodes forming dynamic N */}
          <circle cx="28" cy="30" r="10" fill="#EEDCF5" />
          <circle cx="28" cy="70" r="10" fill="#EEDCF5" />
          <circle cx="72" cy="30" r="10" fill="#EEDCF5" />
          <circle cx="72" cy="70" r="10" fill="#EEDCF5" />
          <path d="M28 30V70L72 30V70" stroke="#EEDCF5" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="6" fill="#20C997" />
        </svg>
      </div>

      {showWordmark && (
        <span
          className={cn(
            'font-extrabold select-none',
            sizeMap[size].text,
            variant === 'white'
              ? 'text-white'
              : variant === 'dark'
              ? 'text-[#17131A]'
              : 'text-[#17131A] dark:text-white'
          )}
          style={{ letterSpacing: '0.04em' }}
        >
          NEXO
        </span>
      )}
    </div>
  );
};
