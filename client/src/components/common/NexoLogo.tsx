import React from 'react';
import { cn } from '../../lib/utils';
import logoAsset from '../../assets/logo.png';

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
    sm: { icon: 'w-7 h-7 sm:w-8 sm:h-8', text: 'text-xl sm:text-2xl font-black tracking-tight', gap: 'gap-1.5' },
    md: { icon: 'w-10 h-10', text: 'text-2xl font-black tracking-tight', gap: 'gap-2' },
    lg: { icon: 'w-16 h-16', text: 'text-4xl font-black tracking-tight', gap: 'gap-2.5' },
    xl: { icon: 'w-24 h-24', text: 'text-5xl font-black tracking-tight', gap: 'gap-3' },
  };

  return (
    <div className={cn('inline-flex items-center', sizeMap[size].gap, className)}>
      {/* Connected Emblem */}
      <div className={cn('relative flex items-center justify-center shrink-0', pulse && 'animate-pulse')}>
        <img
          src={logoAsset || '/logo.png'}
          alt="NEXO"
          className={cn(
            'object-contain select-none pointer-events-none transition-all',
            // When in dark mode or variant is white, invert to brilliant white so it is never dark-on-dark
            variant === 'white'
              ? 'brightness-0 invert'
              : 'dark:brightness-0 dark:invert',
            sizeMap[size].icon
          )}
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
              'font-black select-none leading-none tracking-tight font-sans',
              sizeMap[size].text,
              variant === 'white'
                ? 'text-white'
                : variant === 'dark'
                ? 'text-[#110D16]'
                : 'bg-gradient-to-r from-[#5B1B66] via-[#7B2B88] to-[#8B3FA3] dark:from-[#FFFFFF] dark:via-[#F1E8F7] dark:to-[#C084FC] bg-clip-text text-transparent'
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
