import React from 'react';
import { Home, Compass } from 'lucide-react';
import { RConnectLogo } from '../components/common/RConnectLogo';

interface NotFoundPageProps {
  onReturnHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onReturnHome }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[100dvh] p-6 text-center max-w-sm mx-auto text-[#171717] dark:text-[#F5F5F5]">
      <RConnectLogo size="lg" showWordmark={true} className="mb-8" />

      <div className="w-20 h-20 rounded-3xl bg-[#FFF0EB] dark:bg-[#FF5A36]/10 text-[#FF5A36] flex items-center justify-center mb-6 shadow-sm">
        <Compass className="w-10 h-10 animate-spin [animation-duration:8s]" />
      </div>

      <h1 className="text-4xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mb-2">
        404
      </h1>
      <h2 className="text-xl font-bold text-[#FF5A36] mb-2">
        Lost in Space?
      </h2>
      <p className="text-xs text-[#737373] dark:text-[#A1A1AA] mb-8 leading-relaxed">
        The page you're looking for doesn't exist or has moved into another dimension.
      </p>

      <button
        onClick={onReturnHome}
        className="w-full py-3.5 rounded-xl font-bold text-sm bg-[#FF5A36] text-white hover:bg-[#E94727] transition-all shadow-sm flex items-center justify-center gap-2 btn-press"
      >
        <Home className="w-4 h-4" />
        <span>Back to Home</span>
      </button>
    </div>
  );
};
