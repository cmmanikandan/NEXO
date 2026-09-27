import React, { useState } from 'react';
import { ArrowLeft, HelpCircle, ChevronDown, Send, CheckCircle2 } from 'lucide-react';

interface HelpSupportPageProps {
  onBack: () => void;
}

const FAQS = [
  {
    q: 'How does random matchmaking work?',
    a: 'When you tap "Start Random Chat", you enter a real-time matching queue. Our system pairs you instantly with another active online stranger who is looking to chat.',
  },
  {
    q: 'Are my random messages really temporary?',
    a: 'Yes, 100%! Random chat messages are streamed through temporary in-memory rooms. They are NEVER written to our database. When anyone presses "Next Person", the messages are permanently destroyed.',
  },
  {
    q: 'How do I chat with someone permanently?',
    a: 'During a random conversation, send a Friend Request. If the stranger accepts, you become friends and can exchange persistent messages in the "My Friends" and "Chats" tabs.',
  },
  {
    q: 'Can a blocked person ever match with me again?',
    a: 'No. When you block a user, our matchmaking algorithm checks the block relationship before creating any room and ensures you will never be paired together.',
  },
];

export const HelpSupportPage: React.FC<HelpSupportPageProps> = ({ onBack }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [feedback, setFeedback] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;
    setSubmitted(true);
    setFeedback('');
    setTimeout(() => setSubmitted(false), 3000);
  };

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
          Help & Support
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-6">
        {/* FAQs Section */}
        <div>
          <h2 className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-3 px-1">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {FAQS.map((faq, i) => {
              const isOpen = openIdx === i;
              return (
                <div
                  key={i}
                  className="rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm overflow-hidden"
                >
                  <button
                    onClick={() => setOpenIdx(isOpen ? null : i)}
                    className="w-full flex items-center justify-between p-4 text-left font-bold text-sm text-[#17131A] dark:text-white"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isOpen ? 'rotate-180 text-[#8B3FA3]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-[#74707A] dark:text-[#AAA3B0] leading-relaxed border-t border-purple-50 dark:border-purple-950/40 pt-2.5">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Contact Support Form */}
        <div className="p-5 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm">
          <div className="flex items-center gap-2 mb-2 text-[#5B1B66] dark:text-[#C084FC]">
            <HelpCircle className="w-5 h-5" />
            <h3 className="text-base font-bold text-[#17131A] dark:text-white">
              Need Direct Assistance?
            </h3>
          </div>
          <p className="text-xs text-[#74707A] dark:text-[#AAA3B0] mb-4">
            Send our team a question, bug report, or feature suggestion.
          </p>

          {submitted ? (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>Thank you! Your inquiry has been sent to our support team.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={3}
                placeholder="Describe your issue or suggestion..."
                className="w-full px-4 py-3 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-sm text-[#17131A] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8B3FA3] resize-none"
              />
              <button
                type="submit"
                disabled={!feedback.trim()}
                className="w-full py-3 rounded-nexo-btn font-bold text-xs bg-[#5B1B66] text-white hover:bg-[#8B3FA3] disabled:opacity-50 transition-all flex items-center justify-center gap-2 btn-press"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit Inquiry</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
