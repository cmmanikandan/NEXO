import React, { useState } from 'react';
import { RConnectLogo } from '../components/common/RConnectLogo';
import { useAuthStore } from '../store/useAuthStore';
import { ArrowRight } from 'lucide-react';

interface OnboardingPageProps {
  onComplete: () => void;
}

interface OnboardingSlide {
  image: string;
  alt: string;
  title: string;
  description: string;
  buttonText: string;
}

const SLIDES: OnboardingSlide[] = [
  {
    image: '/welcome/meet-new-people.png',
    alt: 'Meet Random illustration',
    title: 'Meet Random',
    description: 'Connect instantly with spontaneous people online from anywhere in the world.',
    buttonText: 'Continue',
  },
  {
    image: '/welcome/chat-freely.png',
    alt: 'Chat Freely illustration',
    title: 'Chat Freely',
    description: 'Start private conversations without giving away your personal identity or contact info.',
    buttonText: 'Continue',
  },
  {
    image: '/welcome/next.png',
    alt: 'Connect Real illustration',
    title: 'Connect Real',
    description: 'Vibe with someone? Become permanent friends and keep the conversation going.',
    buttonText: 'Get Started',
  },
];

export const OnboardingPage: React.FC<OnboardingPageProps> = ({ onComplete }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    completeOnboarding();
    onComplete();
  };

  const slide = SLIDES[currentSlide];

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-between bg-[#FFFAF8] dark:bg-[#0F0F10] text-[#171717] dark:text-[#F5F5F5] overflow-hidden select-none">
      <div className="w-full max-w-[480px] mx-auto h-[100dvh] flex flex-col justify-between px-6 py-5 safe-top safe-bottom">
        {/* Top Header: Brand name on LEFT, Skip on RIGHT */}
        <header className="w-full flex items-center justify-between pt-1 pb-2 shrink-0">
          <div className="flex items-center">
            <RConnectLogo size="sm" showWordmark={true} />
          </div>

          {/* Skip Button */}
          <button
            type="button"
            onClick={handleFinish}
            className="text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] hover:text-[#FF5A36] dark:hover:text-white px-3 py-1.5 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] transition-colors btn-press"
          >
            Skip
          </button>
        </header>

        {/* Center Section: Illustration + Text */}
        <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-2 w-full my-auto overflow-hidden">
          {/* Illustration Container — large, fills available space */}
          <div
            key={currentSlide}
            className="w-full flex items-center justify-center animate-in fade-in duration-200 ease-out"
            style={{ height: 'clamp(200px, 40dvh, 340px)' }}
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-full h-full object-contain select-none pointer-events-none drop-shadow-md transition-all duration-300"
            />
          </div>

          {/* Title directly below illustration */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717] dark:text-[#F5F5F5] mt-5 tracking-tight leading-tight">
            {slide.title}
          </h1>

          {/* Description */}
          <p className="text-xs sm:text-sm text-[#737373] dark:text-[#A1A1AA] max-w-xs sm:max-w-sm mt-2 leading-relaxed font-normal">
            {slide.description}
          </p>

          {/* Pagination Indicators */}
          <div className="flex items-center justify-center gap-2 mt-6" role="tablist">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`transition-all duration-200 rounded-full h-1.5 ${
                  currentSlide === index
                    ? 'w-6 bg-[#FF5A36]'
                    : 'w-2 bg-[#EDE7E3] dark:bg-[#2A2A2D] hover:bg-[#A1A1AA]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Bottom CTA Button */}
        <div className="w-full pt-3 pb-1 shrink-0">
          <button
            type="button"
            onClick={handleNext}
            className="w-full py-3.5 sm:py-4 rounded-xl font-bold text-sm sm:text-base tracking-wide bg-[#FF5A36] hover:bg-[#E94727] active:bg-[#C93A20] text-white transition-all shadow-md shadow-[#FF5A36]/25 flex items-center justify-center gap-2 btn-press"
          >
            <span>{slide.buttonText}</span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;
