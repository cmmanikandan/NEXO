import React from 'react';
import {
  Shield,
  Bell,
  Moon,
  Sun,
  Globe,
  Ban,
  HelpCircle,
  Info,
  ChevronRight,
  ArrowLeft,
  UserCheck,
} from 'lucide-react';
import { useThemeStore } from '../store/useThemeStore';
import { useAuthStore } from '../store/useAuthStore';

interface SettingsPageProps {
  onBack: () => void;
  onOpenPrivacy: () => void;
  onOpenBlockedUsers: () => void;
  onOpenNotifications: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  onBack,
  onOpenPrivacy,
  onOpenBlockedUsers,
  onOpenNotifications,
}) => {
  const { theme, setTheme } = useThemeStore();
  const user = useAuthStore((state) => state.user);

  return (
    <div className="flex flex-col min-h-screen max-w-xl mx-auto p-4 sm:p-6 pb-24 md:pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6 safe-top">
        <button
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-purple-100/60 dark:hover:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-[#17131A] dark:text-white">
          Settings
        </h1>
        <div className="w-8" />
      </div>

      <div className="space-y-6">
        {/* Appearance Section */}
        <div>
          <h2 className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2.5 px-1">
            Appearance
          </h2>
          <div className="p-4 rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Moon className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Theme</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Select visual appearance</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-2">
              {(['light', 'dark', 'system'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTheme(t)}
                  className={`py-2 rounded-xl text-xs font-bold capitalize transition-all ${
                    theme === t
                      ? 'bg-[#5B1B66] text-white shadow-sm'
                      : 'bg-purple-50 dark:bg-purple-950/40 text-[#74707A] dark:text-[#AAA3B0] hover:text-black dark:hover:text-white'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grouped Settings Rows */}
        <div>
          <h2 className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2.5 px-1">
            Preferences & Safety
          </h2>
          <div className="rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm divide-y divide-purple-100/60 dark:divide-purple-950/40 overflow-hidden">
            {/* Account */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <UserCheck className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Account Status</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Anonymous #{user?.anonymousNumber}</p>
                </div>
              </div>
              <span className="text-[11px] font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>

            {/* Notifications */}
            <button
              onClick={onOpenNotifications}
              className="w-full flex items-center justify-between p-4 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5">
                <Bell className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Notifications</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Manage alerts and activity</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Privacy */}
            <button
              onClick={onOpenPrivacy}
              className="w-full flex items-center justify-between p-4 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5">
                <Shield className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Privacy & Safety</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">How your identity is protected</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Blocked Users */}
            <button
              onClick={onOpenBlockedUsers}
              className="w-full flex items-center justify-between p-4 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 transition-colors text-left"
            >
              <div className="flex items-center gap-3.5">
                <Ban className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Blocked Users</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Manage users you've blocked</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>

            {/* Language */}
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <Globe className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Language</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Interface display language</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-gray-500">English</span>
            </div>
          </div>
        </div>

        {/* Support & About */}
        <div>
          <h2 className="text-xs font-bold text-[#74707A] dark:text-[#AAA3B0] uppercase tracking-wider mb-2.5 px-1">
            About NEXO
          </h2>
          <div className="rounded-nexo-card bg-white dark:bg-[#18121C] border border-purple-100/80 dark:border-purple-950/60 shadow-sm divide-y divide-purple-100/60 dark:divide-purple-950/40 overflow-hidden">
            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <Info className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Version</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">NEXO v1.0.0 Production</p>
                </div>
              </div>
              <span className="text-xs text-gray-400">Latest</span>
            </div>

            <div className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3.5">
                <HelpCircle className="w-5 h-5 text-[#8B3FA3] dark:text-[#C084FC]" />
                <div>
                  <p className="text-sm font-bold text-[#17131A] dark:text-white">Safety Center</p>
                  <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">Guidelines & Community Respect</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
