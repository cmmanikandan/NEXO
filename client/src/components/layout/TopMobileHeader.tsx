import React from 'react';
import { Download } from 'lucide-react';
import { RConnectLogo } from '../common/RConnectLogo';
import { renderAvatar } from '../../lib/avatars';
import { useAuthStore } from '../../store/useAuthStore';
import { TabType } from './DesktopSidebar';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { PwaInstallModal } from '../modals/PwaInstallModal';

interface TopMobileHeaderProps {
  currentTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const TopMobileHeader: React.FC<TopMobileHeaderProps> = ({
  currentTab,
  onTabChange,
}) => {
  const user = useAuthStore((state) => state.user);
  const { isInstalled, installApp, showGuide, setShowGuide, hasNativePrompt, isIOS, isAndroid } = usePwaInstall();
  const defaultPlatform = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';

  return (
    <>
      <header className="flex md:hidden items-center justify-between px-4 py-3 bg-white/95 dark:bg-[#19191B]/95 backdrop-blur-md border-b border-[#EDE7E3] dark:border-[#2A2A2D] sticky top-0 z-30 safe-top">
        {/* Brand Logo */}
        <button onClick={() => onTabChange('home')} className="btn-press" aria-label="Go to Home">
          <RConnectLogo size="sm" showWordmark={true} />
        </button>

        {/* Top Right: Install Button & Profile Avatar */}
        <div className="flex items-center gap-2">
          {!isInstalled && (
            <button
              type="button"
              onClick={installApp}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF0EB] dark:bg-[#222225] border border-[#FF5A36]/30 text-[#FF5A36] dark:text-[#FF7A59] text-xs font-bold btn-press shadow-xs"
              aria-label="Install RConnect App"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install</span>
            </button>
          )}

          {user && (
            <button
              onClick={() => onTabChange('profile')}
              className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-transform btn-press ${
                currentTab === 'profile'
                  ? 'border-[#FF5A36] scale-105 shadow-xs'
                  : 'border-[#EDE7E3] dark:border-[#2A2A2D]'
              }`}
              title="My Profile"
              aria-label="My Profile"
            >
              {renderAvatar(user.avatarUrl, 'w-full h-full')}
            </button>
          )}
        </div>
      </header>

      <PwaInstallModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        onNativeInstall={installApp}
        hasNativePrompt={hasNativePrompt}
        defaultPlatform={defaultPlatform}
      />
    </>
  );
};

export default TopMobileHeader;
