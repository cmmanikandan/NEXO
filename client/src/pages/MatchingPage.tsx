import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';

interface MatchingPageProps {
  onCancel: () => void;
}

export const MatchingPage: React.FC<MatchingPageProps> = ({ onCancel }) => {
  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between items-center p-8 bg-[#FAF8FC] dark:bg-[#0F0B12] max-w-lg mx-auto">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between safe-top">
        <NexoLogo size="sm" />
        <span className="text-xs font-semibold text-[#8B3FA3] dark:text-[#C084FC] flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#20C997] animate-ping" />
          Redis Queue Active
        </span>
      </div>

      {/* Pulsing Matchmaking Radar Animation */}
      <div className="flex flex-col items-center text-center my-auto">
        <div className="relative flex items-center justify-center w-64 h-64 mb-8">
          {/* Animated concentric radar rings */}
          <div className="absolute w-64 h-64 rounded-full border border-purple-300/40 dark:border-purple-800/40 animate-ping [animation-duration:3s]" />
          <div className="absolute w-48 h-48 rounded-full border border-purple-400/50 dark:border-purple-700/50 animate-ping [animation-duration:2.2s] [animation-delay:0.4s]" />
          <div className="absolute w-32 h-32 rounded-full border border-purple-500/60 dark:border-purple-600/60 animate-ping [animation-duration:1.6s] [animation-delay:0.8s]" />

          {/* Central Logo Box */}
          <div className="relative w-24 h-24 rounded-3xl bg-white dark:bg-[#18121C] shadow-2xl border-2 border-[#8B3FA3] flex items-center justify-center p-4 z-10">
            <img src="/logo.png" alt="NEXO" className="w-full h-full object-contain animate-pulse-subtle" />
          </div>
        </div>

        {/* Titles */}
        <h2 className="text-2xl font-extrabold text-[#17131A] dark:text-white mb-2">
          Finding someone new...
        </h2>
        <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] max-w-xs leading-relaxed">
          Looking for someone who's online right now.
        </p>

        <div className="inline-flex items-center gap-2 mt-6 px-4 py-1.5 rounded-full bg-purple-100/60 dark:bg-purple-950/40 text-xs font-medium text-[#8B3FA3] dark:text-[#EEDCF5]">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400 animate-spin [animation-duration:4s]" />
          <span>Checking compatibility & privacy filters</span>
        </div>
      </div>

      {/* Cancel Action */}
      <div className="w-full max-w-xs safe-bottom">
        <button
          onClick={onCancel}
          className="w-full py-3.5 rounded-nexo-btn font-bold text-sm border border-purple-200 dark:border-purple-900 text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-black dark:hover:text-white transition-colors flex items-center justify-center gap-2 btn-press"
        >
          <X className="w-4 h-4" />
          <span>CANCEL</span>
        </button>
      </div>
    </div>
  );
};
