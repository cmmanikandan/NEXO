import React, { useState } from 'react';
import {
  X,
  Share,
  PlusSquare,
  Sparkles,
  Download,
  Laptop,
  Smartphone,
  Apple,
  CheckCircle2,
  ExternalLink,
  MoreVertical,
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface PwaInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNativeInstall?: () => void;
  hasNativePrompt?: boolean;
  defaultPlatform?: 'ios' | 'android' | 'desktop';
}

export const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  isOpen,
  onClose,
  onNativeInstall,
  hasNativePrompt = false,
  defaultPlatform = 'desktop',
}) => {
  const [activeTab, setActiveTab] = useState<'ios' | 'android' | 'desktop'>(defaultPlatform);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#18181B] border border-[#EDE7E3] dark:border-[#27272A] shadow-2xl p-5 sm:p-6 text-[#171717] dark:text-[#F5F5F5] animate-in zoom-in-95 duration-200">
        {/* Glow accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl bg-gradient-to-r from-[#FF5A36] via-[#FF8A00] to-[#FF5A36]" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-[#EDE7E3] dark:border-[#27272A]">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src="/pwa-192.png"
                alt="RConnect"
                className="w-10 h-10 rounded-xl object-cover shadow border border-black/10 dark:border-white/10"
              />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF5A36] text-[9px] font-bold text-white shadow">
                <Sparkles className="w-2.5 h-2.5" />
              </span>
            </div>
            <div>
              <h3 className="font-extrabold text-base tracking-tight font-sans text-neutral-900 dark:text-neutral-50">
                Install RConnect App
              </h3>
              <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
                Fast, fullscreen & offline-ready
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-full text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Native Install Action if available */}
        {hasNativePrompt && onNativeInstall && (
          <div className="mt-4 p-3 rounded-2xl bg-[#FFF0EB] dark:bg-[#FF5A36]/15 border border-[#FF5A36]/30 flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#FF5A36] dark:text-[#FF7A59]">
                1-Click Instant Install Ready
              </p>
              <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA] truncate">
                Click below to trigger the system dialog
              </p>
            </div>
            <button
              type="button"
              onClick={onNativeInstall}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] hover:from-[#E04826] hover:to-[#C93A20] text-white text-xs font-bold shadow flex items-center gap-1.5 active:scale-95 transition-all shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install Now</span>
            </button>
          </div>
        )}

        {/* Device Tabs */}
        <div className="mt-4 grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#F5F5F5] dark:bg-[#222225]">
          <button
            type="button"
            onClick={() => setActiveTab('android')}
            className={cn(
              'flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'android'
                ? 'bg-white dark:bg-[#18181B] text-[#FF5A36] shadow-xs'
                : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
            )}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Android</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ios')}
            className={cn(
              'flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'ios'
                ? 'bg-white dark:bg-[#18181B] text-[#FF5A36] shadow-xs'
                : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
            )}
          >
            <Apple className="w-3.5 h-3.5" />
            <span>iOS / Apple</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('desktop')}
            className={cn(
              'flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all',
              activeTab === 'desktop'
                ? 'bg-white dark:bg-[#18181B] text-[#FF5A36] shadow-xs'
                : 'text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white'
            )}
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
        </div>

        {/* Tab Instructions Content */}
        <div className="py-4">
          {activeTab === 'android' && (
            <div className="space-y-3.5 text-xs text-[#171717] dark:text-[#F5F5F5]">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Tap the browser menu <strong className="inline-flex items-center gap-0.5 font-bold text-[#FF5A36]"><MoreVertical className="w-3.5 h-3.5 inline" /> (three dots)</strong> in the top-right corner.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Select <strong className="font-bold text-[#FF5A36]">Install app</strong> or <strong className="font-bold text-[#FF5A36]">Add to Home screen</strong> from the menu.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Tap <strong className="font-bold text-[#FF5A36]">Install</strong> to add RConnect icon to your home screen!
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ios' && (
            <div className="space-y-3.5 text-xs text-[#171717] dark:text-[#F5F5F5]">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    In Safari, tap the <strong className="inline-flex items-center gap-1 font-bold text-[#FF5A36]"><Share className="w-3.5 h-3.5 inline" /> Share</strong> button in the bottom toolbar.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Scroll down and tap <strong className="inline-flex items-center gap-1 font-bold text-[#FF5A36]"><PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Tap <strong className="font-bold text-[#FF5A36]">Add</strong> in the top-right corner to launch RConnect full screen!
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'desktop' && (
            <div className="space-y-3.5 text-xs text-[#171717] dark:text-[#F5F5F5]">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Look at the right side of the address bar for the <strong className="inline-flex items-center gap-1 font-bold text-[#FF5A36]"><Download className="w-3.5 h-3.5 inline" /> Install App</strong> icon.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Or click browser menu <strong className="inline-flex items-center gap-0.5 font-bold text-[#FF5A36]"><MoreVertical className="w-3.5 h-3.5 inline" /> (three dots)</strong> &rarr; <strong className="font-bold text-[#FF5A36]">Install RConnect</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Confirm <strong className="font-bold text-[#FF5A36]">Install</strong> to get a standalone desktop window with instant notifications!
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Benefits reminder */}
        <div className="mt-1 pt-3 border-t border-[#EDE7E3] dark:border-[#27272A] flex items-center justify-between text-[11px] text-[#737373] dark:text-[#A1A1AA]">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" /> No App Store needed
          </span>
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E]" /> Free & lightweight
          </span>
        </div>

        {/* Footer Action */}
        <div className="mt-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] hover:from-[#E04826] hover:to-[#C93A20] text-white font-bold text-xs shadow-md active:scale-98 transition-all"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};
