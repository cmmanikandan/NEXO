import React, { useState } from 'react';
import { Flag, X, Check } from 'lucide-react';
import { ReportReason } from '@shared/types';
import { api } from '../../lib/api';

interface ReportModalProps {
  isOpen: boolean;
  targetUserId: string;
  targetUserName: string;
  messageId?: string;
  conversationId?: string;
  onClose: () => void;
  onReportSuccess: () => void;
}

const REPORT_REASONS: { id: ReportReason; label: string; desc: string }[] = [
  { id: 'harassment', label: 'Harassment or bullying', desc: 'Targeted attacks, threats, or intimidation' },
  { id: 'spam', label: 'Spam', desc: 'Repetitive advertising or unwanted bulk messages' },
  { id: 'scam', label: 'Scam or fraud', desc: 'Attempts to defraud, ask for money, or steal accounts' },
  { id: 'inappropriate_content', label: 'Inappropriate content', desc: 'Explicit, offensive, or inappropriate material' },
  { id: 'threatening', label: 'Threatening behavior', desc: 'Threats of violence, self-harm, or harm to others' },
  { id: 'hate_speech', label: 'Hate or abusive content', desc: 'Discrimination, slurs, or hate speech' },
  { id: 'sexual_content', label: 'Sexual content', desc: 'Unsolicited sexual messages or imagery' },
  { id: 'other', label: 'Other', desc: 'Something else violating community guidelines' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  targetUserId,
  targetUserName,
  messageId,
  conversationId,
  onClose,
  onReportSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState<ReportReason>('harassment');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await api.reportUser(targetUserId, selectedReason, description);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onReportSuccess();
        onClose();
      }, 1400);
    } catch (err) {
      console.error('Error reporting user:', err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
      <div className="w-full max-w-md bg-white dark:bg-[#19191B] rounded-r-card shadow-2xl border border-[#EDE7E3] dark:border-[#2A2A2D] p-6 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-[#EDE7E3] dark:border-[#2A2A2D] mb-4">
          <div className="flex items-center gap-2 text-red-500">
            <Flag className="w-4 h-4" />
            <h3 className="text-base font-bold">Report {targetUserName}</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          <div className="py-8 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center mx-auto mb-3">
              <Check className="w-8 h-8" />
            </div>
            <h4 className="text-lg font-bold text-[#171717] dark:text-[#F5F5F5] mb-1 font-sans">Report Submitted</h4>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Thank you for helping keep the community safe.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] mb-2 uppercase tracking-wide">
                Why are you reporting this user?
              </label>
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {REPORT_REASONS.map((r) => (
                  <label
                    key={r.id}
                    onClick={() => setSelectedReason(r.id)}
                    className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-colors ${
                      selectedReason === r.id
                        ? 'bg-[#FFF0EB] dark:bg-[#222225] border-[#FF5A36] text-[#FF5A36] font-semibold'
                        : 'border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-gray-50 dark:hover:bg-[#222225]'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold">{r.label}</p>
                      <p className="text-[11px] opacity-75">{r.desc}</p>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-2 ${
                        selectedReason === r.id
                          ? 'border-[#FF5A36] bg-[#FF5A36]'
                          : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      {selectedReason === r.id && (
                        <div className="w-1.5 h-1.5 rounded-full bg-white" />
                      )}
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#737373] dark:text-[#A1A1AA] mb-1.5 uppercase tracking-wide">
                Additional Details (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Provide additional context if relevant..."
                className="w-full px-3.5 py-2.5 rounded-r-input bg-[#FFFAF8] dark:bg-[#222225] border border-[#EDE7E3] dark:border-[#2A2A2D] text-xs text-[#171717] dark:text-[#F5F5F5] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] resize-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-r-btn font-semibold text-xs border border-[#EDE7E3] dark:border-[#2A2A2D] text-[#737373] dark:text-[#A1A1AA] hover:bg-gray-50 dark:hover:bg-[#222225]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-r-btn font-bold text-xs bg-[#FF5A36] text-white hover:bg-[#E94727] active:bg-[#C93A20] transition-colors shadow-xs disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ReportModal;
