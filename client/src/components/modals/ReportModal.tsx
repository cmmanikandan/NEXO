import React, { useState } from 'react';
import { Flag, X, Check } from 'lucide-react';
import { ReportReason } from '@shared/types';
import { api } from '../../lib/api';

interface ReportModalProps {
  isOpen: boolean;
  targetUserId: string;
  targetUserName: string;
  onClose: () => void;
  onReportSuccess: () => void;
}

const REPORT_REASONS: { id: ReportReason; label: string; desc: string }[] = [
  { id: 'inappropriate_content', label: 'Inappropriate Content', desc: 'Offensive or adult content' },
  { id: 'harassment', label: 'Harassment', desc: 'Bullying, hate speech or threats' },
  { id: 'spam', label: 'Spam', desc: 'Repetitive or unwanted advertising' },
  { id: 'scam', label: 'Scam or Fraud', desc: 'Asking for money or sensitive info' },
  { id: 'fake_profile', label: 'Fake Profile', desc: 'Impersonation or bot behavior' },
  { id: 'other', label: 'Other', desc: 'Something else violating safety rules' },
];

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  targetUserId,
  targetUserName,
  onClose,
  onReportSuccess,
}) => {
  const [selectedReason, setSelectedReason] = useState<ReportReason>('inappropriate_content');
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white dark:bg-[#18121C] rounded-nexo-card shadow-2xl border border-purple-100 dark:border-purple-950/60 p-6 animate-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between pb-3 border-b border-purple-50 dark:border-purple-950/40 mb-4">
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
            <h4 className="text-lg font-bold text-[#17131A] dark:text-white mb-1">Report Submitted</h4>
            <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
              Thank you for keeping the NEXO community safe. Our team will review this promptly.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#74707A] dark:text-[#AAA3B0] mb-2 uppercase tracking-wide">
                Why are you reporting this user?
              </label>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {REPORT_REASONS.map((r) => (
                  <label
                    key={r.id}
                    onClick={() => setSelectedReason(r.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-colors ${
                      selectedReason === r.id
                        ? 'bg-purple-50 dark:bg-purple-950/40 border-[#8B3FA3] text-[#5B1B66] dark:text-white font-semibold'
                        : 'border-purple-100/70 dark:border-purple-950/50 text-[#74707A] dark:text-[#AAA3B0] hover:bg-gray-50 dark:hover:bg-purple-950/20'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-medium">{r.label}</p>
                      <p className="text-[11px] text-gray-400 dark:text-gray-500">{r.desc}</p>
                    </div>
                    <input
                      type="radio"
                      name="reportReason"
                      checked={selectedReason === r.id}
                      onChange={() => setSelectedReason(r.id)}
                      className="accent-[#5B1B66]"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#74707A] dark:text-[#AAA3B0] mb-1.5 uppercase tracking-wide">
                Details (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Help us understand the issue..."
                rows={2}
                maxLength={400}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-purple-50/50 dark:bg-purple-950/30 border border-purple-100 dark:border-purple-900/50 text-sm text-[#17131A] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8B3FA3] resize-none"
              />
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 rounded-nexo-btn font-semibold text-xs text-[#74707A] dark:text-[#AAA3B0] hover:bg-gray-100 dark:hover:bg-purple-950/30 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-3 rounded-nexo-btn font-bold text-xs bg-[#EF4444] text-white hover:bg-red-600 transition-colors shadow-md disabled:opacity-50 btn-press"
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
