import React from 'react';
import { Home, Compass } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';

interface NotFoundPageProps {
  onReturnHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onReturnHome }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center max-w-sm mx-auto">
      <NexoLogo size="lg" className="mb-8" />

      <div className="w-20 h-20 rounded-3xl bg-purple-100 dark:bg-purple-950/40 text-[#8B3FA3] dark:text-[#C084FC] flex items-center justify-center mb-6 shadow-md">
        <Compass className="w-10 h-10 animate-spin [animation-duration:8s]" />
      </div>

      <h1 className="text-4xl font-extrabold text-[#17131A] dark:text-white mb-2">
        404
      </h1>
      <h2 className="text-xl font-bold text-[#8B3FA3] dark:text-[#C084FC] mb-2">
        Lost in Space?
      </h2>
      <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mb-8 leading-relaxed">
        The page you're looking for doesn't exist or has moved into another dimension.
      </p>

      <button
        onClick={onReturnHome}
        className="w-full py-3.5 rounded-nexo-btn font-bold text-sm bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-md flex items-center justify-center gap-2 btn-press"
      >
        <Home className="w-4 h-4" />
        <span>Back to Home</span>
      </button>
    </div>
  );
};
