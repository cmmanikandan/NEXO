import React from 'react';
import { cn } from '../../lib/utils';
import rconnectLogoAsset from '../../assets/rconnect-logo.png';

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
      icon: 'h-6 sm:h-7 w-auto',
      text: 'text-lg sm:text-xl',
      gap: 'gap-2',
      tagline: 'text-xs',
    },
    md: {
      icon: 'h-7 sm:h-8 w-auto',
      text: 'text-2xl sm:text-[25px]',
      gap: 'gap-2',
      tagline: 'text-sm',
    },
    lg: {
      icon: 'h-11 sm:h-12 w-auto',
      text: 'text-3xl sm:text-4xl',
      gap: 'gap-2.5',
      tagline: 'text-base',
    },
    xl: {
      icon: 'h-16 sm:h-20 w-auto',
      text: 'text-4xl sm:text-5xl',
      gap: 'gap-3',
      tagline: 'text-lg',
    },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={cn('inline-flex items-center select-none', currentSize.gap, className)}>
      {/* Official Prominent RC Monogram Logo */}
      <img
        src={rconnectLogoAsset || '/rconnect-logo.png'}
        alt="RConnect"
        className={cn(
          currentSize.icon,
          'object-contain shrink-0 drop-shadow-xs transition-transform',
          pulse && 'animate-pulse'
        )}
        loading="eager"
      />

      {/* RConnect Wordmark with sleek modern tech typography */}
      {showWordmark && (
        <div className="flex flex-col justify-center">
          <div className="flex items-center leading-none">
            <span
              className={cn(
                'leading-none tracking-tight inline-flex items-baseline',
                currentSize.text
              )}
              style={{
                fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
                letterSpacing: '-0.03em',
              }}
            >
              <span className="text-[#FF5A36] font-black">R</span>
              <span
                className={cn(
                  'font-bold tracking-tight',
                  variant === 'white'
                    ? 'text-white'
                    : variant === 'dark'
                    ? 'text-[#171717]'
                    : variant === 'orange'
                    ? 'text-[#FF5A36]'
                    : 'text-[#171717] dark:text-[#F5F5F5]'
                )}
              >
                {casing === 'upper' ? 'CONNECT' : 'Connect'}
              </span>
            </span>
          </div>

          {showTagline && (
            <span
              className={cn(
                'text-[#FF5A36] dark:text-[#FF7A59] mt-1 font-semibold tracking-wide',
                currentSize.tagline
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
