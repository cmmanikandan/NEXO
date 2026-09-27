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
        'group relative inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-sm tracking-wide text-white transition-all overflow-hidden btn-press shadow-lg',
        'bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#5B1B66] bg-[length:200%_auto] hover:bg-right hover:shadow-purple-500/25',
        disabled && 'opacity-50 cursor-not-allowed',
        className
      )}
    >
      <Sparkles className="w-4 h-4 text-purple-200 transition-transform group-hover:rotate-12" />
      <span className="uppercase tracking-wider">Next Person</span>
      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
    </button>
  );
};
