import React from 'react';
import {
  Shield,
  Moon,
  Globe,
  Ban,
  HelpCircle,
  Info,
  ChevronRight,
  ArrowLeft,
  UserCheck,
  FileText,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { PwaInstallModal } from '../components/modals/PwaInstallModal';

interface SettingsPageProps {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onOpenBlockedUsers: () => void;
  onOpenTerms: () => void;
  onOpenSafetyCenter: () => void;
  onOpenGuidelines: () => void;
  onOpenHelpSupport: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  onBack,
  onOpenPrivacy,
  onOpenBlockedUsers,
  onOpenTerms,
  onOpenSafetyCenter,
  onOpenGuidelines,
  onOpenHelpSupport,
}) => {
  const { theme, setTheme } = useThemeStore();
  const user = useAuthStore((state) => state.user);
  const { isInstalled, installApp, showGuide, setShowGuide, hasNativePrompt, isIOS, isAndroid } = usePwaInstall();
  const defaultPlatform = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12 select-none">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          aria-label="Go back"
          className="p-2 -ml-2 rounded-full hover:bg-[#FFF0EB] dark:hover:bg-[#19191B] text-[#737373] dark:text-[#A1A1AA] transition-colors btn-press"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#171717] dark:text-[#F5F5F5] font-sans">
          Settings
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-6">
        {/* App Installation */}
        {!isInstalled && (
          <div>
            <h2 className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2.5 px-1">
              App Installation
            </h2>
            <div className="p-4 rounded-r-card bg-gradient-to-r from-[#FFF0EB] to-white dark:from-[#222225] dark:to-[#19191B] border border-[#FF5A36]/30 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#FF5A36] text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Download className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#171717] dark:text-[#F5F5F5] truncate">
                    Install RConnect PWA
                  </p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
                    Add to home screen for fullscreen & fast access
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={installApp}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] hover:from-[#E04826] hover:to-[#C93A20] text-white text-xs font-bold shadow-md active:scale-95 transition-all shrink-0"
              >
                Install
              </button>
            </div>
          </div>
        )}

        {/* Appearance Section */}
        <div>
          <h2 className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2.5 px-1">
            Appearance
          </h2>
          <div className="p-4 rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Moon className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Theme</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Select visual appearance</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`py-2 rounded-r-btn text-xs font-bold capitalize transition-all ${
                    theme === t
                      ? 'bg-[#FF5A36] text-white shadow-xs'
                      : 'bg-[#FFFAF8] dark:bg-[#222225] text-[#737373] dark:text-[#A1A1AA] hover:text-[#171717] dark:hover:text-white border border-[#EDE7E3] dark:border-[#2A2A2D]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preferences & Safety */}
        <div>
          <h2 className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2.5 px-1">
            Preferences & Safety
          </h2>
          <div className="rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs divide-y divide-[#EDE7E3] dark:divide-[#2A2A2D] overflow-hidden">
            {/* Account */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <UserCheck className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Account Status</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Anonymous #{user?.anonymousNumber || 'User'}</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-[#FF5A36] bg-[#FFF0EB] dark:bg-[#222225] px-2.5 py-0.5 rounded-full border border-[#FFE3DB] dark:border-[#2A2A2D]">
                Active
              </span>
            </div>

            {/* Privacy */}
            <button
              onClick={onOpenPrivacy}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Privacy & Protection</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">How your identity is secured</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Blocked Users */}
            <button
              onClick={onOpenBlockedUsers}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Ban className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Blocked Users</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Manage users you've blocked</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Language */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Globe className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Language</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Interface display language</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md">
                English
              </span>
            </div>
          </div>
        </div>

        {/* Safety & Legal Center */}
        <div>
          <h2 className="text-xs font-bold text-[#737373] dark:text-[#A1A1AA] uppercase tracking-wider mb-2.5 px-1">
            Safety & Legal
          </h2>
          <div className="rounded-r-card bg-white dark:bg-[#19191B] border border-[#EDE7E3] dark:border-[#2A2A2D] shadow-xs divide-y divide-[#EDE7E3] dark:divide-[#2A2A2D] overflow-hidden">
            {/* Safety Center */}
            <button
              onClick={onOpenSafetyCenter}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Safety Center</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Guidelines & protection measures</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Community Guidelines */}
            <button
              onClick={onOpenGuidelines}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Community Guidelines</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Rules for respect & good vibes</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Terms of Service */}
            <button
              onClick={onOpenTerms}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Terms of Service</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">Platform rules and user agreement</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Help & Support */}
            <button
              onClick={onOpenHelpSupport}
              className="w-full flex items-center justify-between p-4 hover:bg-[#FFF0EB]/40 dark:hover:bg-[#222225]/40 transition-colors text-left btn-press"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">Help & Support</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">FAQs & contact inquiries</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Version */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-[#FFF0EB] dark:bg-[#222225] flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5 text-[#FF5A36]" />
                </div>
                <div>
                  <p className="text-sm font-bold text-[#171717] dark:text-[#F5F5F5]">App Version</p>
                  <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">RCONNECT v1.0.0 Production</p>
                </div>
              </div>
              <span className="text-xs text-[#FF5A36] font-semibold bg-[#FFF0EB] dark:bg-[#222225] px-2.5 py-0.5 rounded-full border border-[#FFE3DB] dark:border-[#2A2A2D]">
                Live
              </span>
            </div>
          </div>
        </div>
      </div>

      <PwaInstallModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        onNativeInstall={installApp}
        hasNativePrompt={hasNativePrompt}
        defaultPlatform={defaultPlatform}
      />
    </div>
  );
};

export default SettingsPage;
