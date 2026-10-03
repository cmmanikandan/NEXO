import React from 'react';
import { cn } from '../../lib/utils';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionText,
  onAction,
  className,
}) => {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center p-8 max-w-sm mx-auto select-none', className)}>
      <div className="w-16 h-16 rounded-2xl bg-[#FFF0EB] dark:bg-[#19191B] text-[#FF5A36] border border-[#FFE3DB] dark:border-[#2A2A2D] flex items-center justify-center mb-4 shadow-xs">
        <Icon className="w-8 h-8 stroke-[1.9]" />
      </div>
      <h3 className="text-lg font-bold text-[#171717] dark:text-[#F5F5F5] mb-1.5">{title}</h3>
      <p className="text-sm text-[#737373] dark:text-[#A1A1AA] mb-6 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="btn-press px-6 py-3 rounded-r-btn font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-colors shadow-xs"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

export default EmptyState;
