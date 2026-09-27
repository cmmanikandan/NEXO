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
    sm: { icon: 'w-7 h-7', text: 'text-xl tracking-tight' },
    md: { icon: 'w-10 h-10', text: 'text-2xl font-black tracking-tight' },
    lg: { icon: 'w-16 h-16', text: 'text-3xl font-black tracking-tight' },
    xl: { icon: 'w-24 h-24', text: 'text-5xl font-black tracking-tight' },
  };

  return (
    <div className={cn('inline-flex items-center gap-3', className)}>
      {/* 3D Glowing Connected Node Emblem */}
      <div className={cn('relative flex items-center justify-center shrink-0', pulse && 'animate-pulse')}>
        {/* Ambient glow */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#8B3FA3] to-[#20C997] blur-md opacity-40 -z-10" />

        <img
          src="/logo.png"
          alt="NEXO"
          className={cn(
            'object-contain rounded-2xl select-none pointer-events-none drop-shadow-md transition-transform',
            sizeMap[size].icon,
            pulse && 'scale-105'
          )}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />

        {/* Crisp Vector 3D backup */}
        <svg
          viewBox="0 0 100 100"
          className={cn(sizeMap[size].icon, 'hidden [&:only-child]:block')}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="nexo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#5B1B66" />
              <stop offset="50%" stopColor="#8B3FA3" />
              <stop offset="100%" stopColor="#20C997" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#8B3FA3" floodOpacity="0.4" />
            </filter>
          </defs>
          <rect width="100" height="100" rx="30" fill="url(#nexo-grad)" filter="url(#glow)" />
          {/* Futuristic N connection */}
          <circle cx="28" cy="28" r="9" fill="#FFFFFF" />
          <circle cx="28" cy="72" r="9" fill="#FFFFFF" />
          <circle cx="72" cy="28" r="9" fill="#FFFFFF" />
          <circle cx="72" cy="72" r="9" fill="#FFFFFF" />
          <path d="M28 28V72L72 28V72" stroke="#FFFFFF" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="6" fill="#20C997" />
        </svg>
      </div>

      {showWordmark && (
        <div className="flex flex-col">
          <span
            className={cn(
              'font-black select-none leading-none',
              sizeMap[size].text,
              variant === 'white'
                ? 'text-white'
                : variant === 'dark'
                ? 'text-[#17131A]'
                : 'bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#20C997] dark:from-[#EEDCF5] dark:via-[#C084FC] dark:to-[#20C997] bg-clip-text text-transparent'
            )}
            style={{ letterSpacing: '-0.03em' }}
          >
            NEXO
          </span>
        </div>
      )}
    </div>
  );
};
