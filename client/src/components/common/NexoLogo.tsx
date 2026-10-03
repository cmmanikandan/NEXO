import React from 'react';
import { cn } from '../../lib/utils';
import rLogoAsset from '../../assets/r-logo.png';

export interface RConnectLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showWordmark?: boolean;
  showTagline?: boolean;
  pulse?: boolean;
  className?: string;
  variant?: 'default' | 'white' | 'dark' | 'orange';
  casing?: 'upper' | 'mixed';
}

export const RConnectLogo: React.FC<RConnectLogoProps> = ({
  size = 'md',
  showWordmark = true,
  showTagline = false,
  pulse = false,
  className,
  variant = 'default',
  casing = 'mixed',
}) => {
  const sizeMap = {
    sm: {
      iconClass: 'h-[22px] sm:h-[26px] w-auto',
      fontSize: '1.2rem',
      gap: 'gap-[6px]',
      tagline: 'text-xs',
    },
    md: {
      iconClass: 'h-[26px] sm:h-[30px] w-auto',
      fontSize: '1.45rem',
      gap: 'gap-[7px]',
      tagline: 'text-sm',
    },
    lg: {
      iconClass: 'h-[36px] sm:h-[42px] w-auto',
      fontSize: '2rem',
      gap: 'gap-[8px]',
      tagline: 'text-base',
    },
    xl: {
      iconClass: 'h-[50px] sm:h-[60px] w-auto',
      fontSize: '2.6rem',
      gap: 'gap-[10px]',
      tagline: 'text-lg',
    },
  };

  const s = sizeMap[size];

  const colorClass =
    variant === 'white'
      ? 'text-white'
      : variant === 'dark'
      ? 'text-[#171717]'
      : variant === 'orange'
      ? 'text-[#FF5A36]'
      : 'text-[#171717] dark:text-[#F5F5F5]';

  return (
    <div className={cn('inline-flex items-center select-none', s.gap, className)}>
      {/* Standalone R Logo Icon */}
      <img
        src={rLogoAsset || '/r-logo.png'}
        alt="R"
        className={cn(
          s.iconClass,
          'object-contain shrink-0 transition-transform',
          pulse && 'animate-pulse'
        )}
        loading="eager"
      />

      {/* "Connect" — Outfit SemiBold, stylish but not heavy */}
      {showWordmark && (
        <div className="flex flex-col justify-center">
          <span
            className={cn('leading-none', colorClass)}
            style={{
              fontFamily: "'Outfit', 'Plus Jakarta Sans', 'Inter', -apple-system, sans-serif",
              fontWeight: 600,
              fontSize: s.fontSize,
              letterSpacing: '-0.02em',
              lineHeight: 1,
            }}
          >
            {casing === 'upper' ? 'CONNECT' : 'Connect'}
          </span>

          {showTagline && (
            <span
              className={cn(
                'text-[#FF5A36] dark:text-[#FF7A59] mt-1 font-semibold tracking-wide',
                s.tagline
              )}
              style={{
                fontFamily: "'Caveat', 'Dancing Script', cursive, sans-serif",
              }}
            >
              Meet Random. Connect Real.
            </span>
          )}
        </div>
      )}
    </div>
  );
};

// Backward compatibility alias so all imports remain completely functional
export const NexoLogo = RConnectLogo;
export default RConnectLogo;
