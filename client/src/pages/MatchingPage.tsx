import React from 'react';
import { X, Sparkles } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';

interface MatchingPageProps {
  onCancel: () => void;
}

export const MatchingPage: React.FC<MatchingPageProps> = ({ onCancel }) => {
  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between items-center p-6 sm:p-10 bg-[#FAF8FC] dark:bg-[#0F0B12] max-w-lg mx-auto overflow-hidden">
      {/* Top Header */}
      <div className="w-full flex items-center justify-between safe-top">
        <NexoLogo size="sm" />
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-[#20C997] text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-[#20C997] animate-ping" />
          <span>Searching live</span>
        </div>
      </div>

      {/* 3D Holographic Gyroscope Scanner Element */}
      <div className="flex flex-col items-center text-center my-auto relative">
        <div className="relative flex items-center justify-center w-72 h-72 sm:w-80 sm:h-80 mb-6">
          {/* 3D Gyroscope Outer Orbit Ring */}
          <div
            className="absolute w-72 h-72 rounded-full border-2 border-dashed border-[#8B3FA3]/40 animate-spin"
            style={{ animationDuration: '14s', transform: 'rotateX(60deg)' }}
          />

          {/* 3D Gyroscope Cross Orbit Ring */}
          <div
            className="absolute w-64 h-64 rounded-full border-2 border-dashed border-[#20C997]/40 animate-spin"
            style={{ animationDuration: '10s', animationDirection: 'reverse', transform: 'rotateY(60deg)' }}
          />

          {/* Glowing Radial Wave Field */}
          <div className="absolute w-56 h-56 rounded-full bg-gradient-to-tr from-[#5B1B66]/30 via-[#8B3FA3]/20 to-[#20C997]/20 blur-2xl animate-pulse [animation-duration:2.5s]" />

          {/* Floating Orbiting 3D Nodes */}
          <div className="absolute w-4 h-4 rounded-full bg-[#20C997] shadow-lg shadow-teal-500/50 animate-bounce [animation-duration:3s] top-6 left-12" />
          <div className="absolute w-3.5 h-3.5 rounded-full bg-[#8B3FA3] shadow-lg shadow-purple-500/50 animate-bounce [animation-duration:3.8s] [animation-delay:0.8s] bottom-10 right-10" />
          <div className="absolute w-3 h-3 rounded-full bg-yellow-400 shadow-md animate-bounce [animation-duration:2.8s] [animation-delay:1.5s] top-16 right-12" />

          {/* Central 3D Glassmorphic Hologram Orb */}
          <div className="relative w-32 h-32 rounded-[38px] bg-white/90 dark:bg-[#18121C]/90 backdrop-blur-2xl shadow-2xl border-2 border-[#8B3FA3] flex items-center justify-center p-5 z-10 transition-transform duration-300 hover:scale-105">
            <img src="/logo.png" alt="NEXO" className="w-full h-full object-contain animate-pulse-subtle" />
          </div>
        </div>

        {/* Dynamic Titles */}
        <h2 className="text-2xl sm:text-3xl font-black text-[#17131A] dark:text-white mb-2 tracking-tight">
          Finding someone new...
        </h2>
        <p className="text-sm text-[#74707A] dark:text-[#AAA3B0] max-w-xs leading-relaxed">
          Matching you with an online stranger who shares good vibes.
        </p>

        {/* Live scanning pill */}
        <div className="inline-flex items-center gap-2 mt-6 px-4 py-2 rounded-full bg-purple-100/70 dark:bg-purple-950/50 text-xs font-semibold text-[#5B1B66] dark:text-[#EEDCF5] shadow-sm">
          <Sparkles className="w-4 h-4 text-yellow-400 animate-spin [animation-duration:3s]" />
          <span>Anonymous room preparing</span>
        </div>
      </div>

      {/* Cancel Button */}
      <div className="w-full max-w-xs safe-bottom">
        <button
          onClick={onCancel}
          className="w-full py-3.5 rounded-nexo-btn font-bold text-sm border border-purple-200 dark:border-purple-900 text-[#74707A] dark:text-[#AAA3B0] hover:bg-purple-50 dark:hover:bg-purple-950/30 hover:text-black dark:hover:text-white transition-colors flex items-center justify-center gap-2 btn-press"
        >
          <X className="w-4 h-4" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );
};
