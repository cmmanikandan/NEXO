/**
 * ConnectionStatusBar — NEXO Connection Quality Indicator
 *
 * Shows ONLY when:
 *   - User has no internet connection (offline)  →  "No internet · Trying to reconnect..."
 *   - Internet comes back online                 →  "Back online" for 2 seconds then hides
 *
 * Normal online state has zero visual noise.
 */

import React, { useEffect, useState, useRef } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import type { ConnectionQuality } from '../../hooks/usePresence';

interface ConnectionStatusBarProps {
  quality: ConnectionQuality;
}

export const ConnectionStatusBar: React.FC<ConnectionStatusBarProps> = ({ quality }) => {
  const [showBackOnline, setShowBackOnline] = useState(false);
  const wasOffline = useRef(false);

  useEffect(() => {
    if (quality === 'offline') {
      wasOffline.current = true;
      setShowBackOnline(false);
    } else if (quality === 'online' && wasOffline.current) {
      wasOffline.current = false;
      setShowBackOnline(true);
      const timer = setTimeout(() => setShowBackOnline(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [quality]);

  // When internet was restored after being offline
  if (showBackOnline) {
    return (
      <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200/60 dark:border-emerald-900/40 animate-in fade-in slide-in-from-top-1 duration-200">
        <Wifi className="w-3.5 h-3.5 text-emerald-500" />
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          Back online
        </span>
      </div>
    );
  }

  // Only show when there is NO internet
  if (quality === 'offline') {
    return (
      <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-950/40 border-b border-red-200/60 dark:border-red-900/40 animate-in fade-in slide-in-from-top-1 duration-200">
        <WifiOff className="w-3.5 h-3.5 text-red-500" />
        <span className="text-[11px] font-semibold text-red-700 dark:text-red-300">
          No internet · Trying to reconnect…
        </span>
      </div>
    );
  }

  // Normal online state — completely hidden
  return null;
};
