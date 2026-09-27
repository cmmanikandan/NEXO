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
          'rounded-full animate-spin border-purple-200 dark:border-purple-950 border-t-[#8B3FA3] dark:border-t-[#C084FC]',
          sizes[size]
        )}
      />
      {label && <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] font-medium animate-pulse">{label}</p>}
    </div>
  );
};
