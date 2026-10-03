import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NextButtonProps {
  onClick: () => void;
  className?: string;
  disabled?: boolean;
}

export const NextButton: React.FC<NextButtonProps> = ({ onClick, className, disabled = false }) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'group relative inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-r-btn font-bold text-xs sm:text-sm tracking-wide text-white transition-all overflow-hidden btn-press shadow-xs',
        'bg-[#FF5A36] hover:bg-[#E94727] active:bg-[#C93A20]',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <Sparkles className="w-3.5 h-3.5 text-[#FFE3DB] transition-transform group-hover:rotate-12" />
      <span>Next Person</span>
      <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
};

export default NextButton;
