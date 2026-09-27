import React from 'react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/useAuthStore';

interface OnlineBadgeProps {
  className?: string;
}

export const OnlineBadge: React.FC<OnlineBadgeProps> = ({ className }) => {
  const onlineCount = useAuthStore((state) => state.onlineCount);

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all',
        'bg-[#EEDCF5]/60 text-[#5B1B66] dark:bg-[#18121C] dark:text-[#EEDCF5] border border-purple-200/50 dark:border-purple-900/40 shadow-sm',
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
      </span>
      <span>
        {onlineCount} {onlineCount === 1 ? 'person online' : 'people online'}
      </span>
    </div>
  );
};
