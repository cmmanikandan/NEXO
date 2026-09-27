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
    <div className={cn('flex flex-col items-center justify-center text-center p-8 max-w-sm mx-auto', className)}>
      <div className="w-16 h-16 rounded-3xl bg-purple-100 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#C084FC] flex items-center justify-center mb-4 shadow-sm">
        <Icon className="w-8 h-8 stroke-[1.75]" />
      </div>
      <h3 className="text-lg font-bold text-[#17131A] dark:text-white mb-1.5">{title}</h3>
      <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] mb-6 leading-relaxed">{description}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="btn-press px-6 py-3 rounded-nexo-btn font-semibold text-sm bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-colors shadow-md"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};
