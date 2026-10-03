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
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md transition-all select-none',
        'bg-[#FFF0EB] text-[#FF5A36] dark:bg-[#19191B] dark:text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D] shadow-xs',
        className
      )}
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22C55E] opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22C55E]"></span>
      </span>
      <span>
        {onlineCount} {onlineCount === 1 ? 'person online' : 'people online'}
      </span>
    </div>
  );
};

export default OnlineBadge;
