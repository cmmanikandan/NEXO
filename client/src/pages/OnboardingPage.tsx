import React, { useState } from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';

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
    alt: 'Meet New People illustration',
    title: 'Meet New People',
    description: 'Connect with random people from around the world who are online right now.',
    buttonText: 'Continue →',
  },
  {
    image: '/welcome/chat-freely.png',
    alt: 'Chat Freely illustration',
    title: 'Chat Freely',
    description: 'Start conversations instantly without sharing your personal identity or credentials.',
    buttonText: 'Continue →',
  },
  {
    image: '/welcome/next.png',
    alt: 'Next Whenever illustration',
    title: 'Next Whenever',
    description: 'Not the right conversation? Just tap Next and immediately meet someone new.',
    buttonText: 'Get Started →',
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
    <div className="fixed inset-0 z-40 flex flex-col justify-between bg-[#0D0910] text-white overflow-hidden select-none">
      <div className="w-full max-w-[520px] mx-auto h-full flex flex-col justify-between p-6 sm:p-10 safe-top safe-bottom">
        {/* Top Header: Logo centered, Skip button on top right */}
        <header className="relative w-full flex items-center justify-between pt-1">
          {/* Invisible spacer to maintain perfect horizontal centering of the logo */}
          <div className="w-12 h-6" aria-hidden="true" />

          {/* Centered NEXO Logo */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center">
            <NexoLogo size="sm" variant="white" />
          </div>

          {/* Skip Button */}
          <button
            type="button"
            onClick={handleFinish}
            className="text-xs font-semibold text-[#B66CFF] hover:text-white px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors btn-press z-10"
          >
            Skip
          </button>
        </header>

        {/* Upper-Middle Section: Transparent Illustration, Title, Description, and Pagination */}
        <div className="my-auto flex flex-col items-center text-center px-4 w-full">
          {/* Illustration Container with generous whitespace - NO card, NO shadow, NO glow, NO background */}
          <div
            key={currentSlide}
            className="w-full flex items-center justify-center min-h-[220px] sm:min-h-[260px] animate-in fade-in duration-250 ease-out"
          >
            <img
              src={slide.image}
              alt={slide.alt}
              className="w-[230px] sm:w-[270px] md:w-[300px] max-w-[320px] h-auto max-h-[240px] sm:max-h-[270px] object-contain select-none pointer-events-none transition-all duration-300"
              style={{
                background: 'transparent',
                boxShadow: 'none',
                filter: 'none',
              }}
            />
          </div>

          {/* Title directly below illustration */}
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-6 sm:mt-8 tracking-tight leading-tight">
            {slide.title}
          </h1>

          {/* Description below title */}
          <p className="text-sm sm:text-base text-[#D4C3DF] max-w-xs sm:max-w-sm mt-3 leading-relaxed font-normal">
            {slide.description}
          </p>

          {/* Three Pagination Indicators below description */}
          <div className="flex items-center justify-center gap-2 mt-8 sm:mt-10" role="tablist">
            {SLIDES.map((_, index) => (
              <button
                key={index}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                className={`transition-all duration-300 rounded-full h-2 ${
                  currentSlide === index
                    ? 'w-8 bg-[#B66CFF]'
                    : 'w-2 bg-[#2D1F38] hover:bg-[#432D53]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Bottom CTA Button */}
        <div className="w-full pt-4">
          <button
            type="button"
            onClick={handleNext}
            className="w-full py-4 rounded-2xl font-bold text-base tracking-wide bg-[#6B1E74] hover:bg-[#7E2489] active:bg-[#581660] text-white transition-all shadow-md shadow-[#6B1E74]/30 flex items-center justify-center gap-2 btn-press"
          >
            <span>{slide.buttonText}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
