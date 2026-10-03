import React from 'react';
import { cn } from '../../lib/utils';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  label?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', className, label }) => {
  const sizes = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
  };

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'rounded-full animate-spin border-[#EDE7E3] dark:border-[#2A2A2D] border-t-[#FF5A36] dark:border-t-[#FF5A36]',
          sizes[size]
        )}
      />
      {label && <p className="text-xs text-[#737373] dark:text-[#A1A1AA] font-medium animate-pulse">{label}</p>}
    </div>
  );
};

export default LoadingSpinner;
