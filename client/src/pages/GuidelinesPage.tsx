import React from 'react';
import { ArrowLeft, CheckCircle, XCircle, HeartHandshake } from 'lucide-react';

interface GuidelinesPageProps {
  onBack: () => void;
}

export const GuidelinesPage: React.FC<GuidelinesPageProps> = ({ onBack }) => {
  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#17131A] dark:text-white">
          Community Guidelines
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-4">
        {/* Do's */}
        <div className="p-5 rounded-nexo-card bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-900/50 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
            <CheckCircle className="w-5 h-5" />
            <span>Things to Do on NEXO</span>
          </div>
          <ul className="text-xs space-y-2 text-[#17131A] dark:text-white leading-relaxed">
            <li>✨ <strong>Be open-minded:</strong> Connect with people from diverse walks of life.</li>
            <li>🤝 <strong>Be respectful:</strong> Treat every stranger with dignity and good manners.</li>
            <li>💬 <strong>Have fun conversations:</strong> Talk about movies, games, passions, or daily stories.</li>
            <li>⚡ <strong>Use "Next Person" graciously:</strong> If the vibe isn't right, simply skip without being rude.</li>
          </ul>
        </div>

        {/* Don'ts */}
        <div className="p-5 rounded-nexo-card bg-red-50/60 dark:bg-red-950/20 border border-red-200/60 dark:border-red-900/50 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold text-sm">
            <XCircle className="w-5 h-5" />
            <span>Things Strictly Prohibited</span>
          </div>
          <ul className="text-xs space-y-2 text-[#17131A] dark:text-white leading-relaxed">
            <li>🚫 <strong>Harassment or Bullying:</strong> Name-calling, threats, or hate speech results in an immediate ban.</li>
            <li>🚫 <strong>Inappropriate Content:</strong> Explicit, suggestive, or NSFW language/images are strictly forbidden.</li>
            <li>🚫 <strong>Scams & Begging:</strong> Asking for money, gifts, crypto, or credit card info.</li>
            <li>🚫 <strong>Spamming & Bots:</strong> Repetitive messaging or promotional marketing.</li>
          </ul>
        </div>

        {/* Closing note */}
        <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-center">
          <p className="text-xs text-[#5B1B66] dark:text-[#EEDCF5] font-medium leading-relaxed">
            Remember: Behind every avatar is a real human being. Let's make every conversation uplifting!
          </p>
        </div>
      </div>
    </div>
  );
};
