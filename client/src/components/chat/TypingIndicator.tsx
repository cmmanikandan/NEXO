import React from 'react';

interface TypingIndicatorProps {
  label?: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ label = 'typing...' }) => {
  return (
    <div className="flex items-center gap-2 px-4 py-1.5 text-xs text-[#8B3FA3] dark:text-[#C084FC] animate-pulse">
      <div className="flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-[#8B3FA3] dark:bg-[#C084FC] animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#8B3FA3] dark:bg-[#C084FC] animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-[#8B3FA3] dark:bg-[#C084FC] animate-bounce" />
      </div>
      <span className="font-medium text-[11px]">{label}</span>
    </div>
  );
};
