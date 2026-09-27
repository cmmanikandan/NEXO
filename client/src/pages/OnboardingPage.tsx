import React, { useState } from 'react';
import { Users, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';

interface OnboardingPageProps {
  onComplete: () => void;
}

const SCREENS = [
  {
    icon: Users,
    title: 'Meet New People',
    description: 'Connect with random people from around the world who are online right now.',
    color: '#8B3FA3',
  },
  {
    icon: ShieldCheck,
    title: 'Chat Freely',
    description: 'Start conversations instantly without sharing your personal identity or credentials.',
    color: '#20C997',
  },
  {
    icon: Zap,
    title: 'Next Whenever',
    description: "Not the right conversation? Just tap Next and immediately meet someone new.",
    color: '#5B1B66',
  },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onComplete }) => {
  const [currentScreen, setCurrentScreen] = useState(0);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  const handleNext = () => {
    if (currentScreen < SCREENS.length - 1) {
      setCurrentScreen((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    completeOnboarding();
    onComplete();
  };

  const screen = SCREENS[currentScreen];
  const Icon = screen.icon;

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between p-6 sm:p-10 bg-[#FAF8FC] dark:bg-[#0F0B12] max-w-lg mx-auto">
      {/* Top Bar with Logo & Skip */}
      <div className="flex items-center justify-between safe-top">
        <NexoLogo size="sm" />
        <button
          onClick={handleFinish}
          className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] hover:text-[#5B1B66] dark:hover:text-white px-3 py-1.5 rounded-full hover:bg-purple-100/50 dark:hover:bg-purple-950/30 transition-colors"
        >
          Skip
        </button>
      </div>

      {/* Main Content Carousel */}
      <div className="flex flex-col items-center text-center my-auto py-8">
        <div
          className="w-24 h-24 rounded-3xl flex items-center justify-center mb-8 shadow-xl transition-transform duration-300"
          style={{ backgroundColor: `${screen.color}20`, color: screen.color }}
        >
          <Icon className="w-12 h-12 stroke-[1.8]" />
        </div>

        <h1 className="text-3xl font-extrabold text-[#17131A] dark:text-white mb-3 tracking-tight">
          {screen.title}
        </h1>

        <p className="text-base text-[#74707A] dark:text-[#AAA3B0] max-w-xs leading-relaxed">
          {screen.description}
        </p>

        {/* Indicators */}
        <div className="flex items-center gap-2 mt-8">
          {SCREENS.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentScreen(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentScreen === i
                  ? 'w-7 bg-[#5B1B66] dark:bg-[#C084FC]'
                  : 'w-2 bg-purple-200 dark:bg-purple-950'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className="space-y-3 safe-bottom">
        <button
          onClick={handleNext}
          className="w-full py-4 rounded-nexo-btn font-bold text-base bg-[#5B1B66] text-white hover:bg-[#8B3FA3] transition-all shadow-lg shadow-purple-950/20 flex items-center justify-center gap-2 btn-press"
        >
          <span>{currentScreen === SCREENS.length - 1 ? 'Get Started' : 'Continue'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
