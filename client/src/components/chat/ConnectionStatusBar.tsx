/**
 * ConnectionStatusBar — NEXO Connection Quality Indicator
 *
 * Shows a slim, non-blocking banner at the top of the chat when:
 *   - User is offline     →  "No internet connection · Trying to reconnect..."
 *   - Connection is poor  →  "🟡 Poor connection"
 *
 * Hides when online (normal state — no visual noise).
 */

import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi, AlertTriangle } from 'lucide-react';
import type { ConnectionQuality } from '../../hooks/usePresence';

interface ConnectionStatusBarProps {
  quality: ConnectionQuality;
}

export const ConnectionStatusBar: React.FC<ConnectionStatusBarProps> = ({ quality }) => {
  const [justCameOnline, setJustCameOnline] = useState(false);

  useEffect(() => {
    if (quality === 'online') {
      setJustCameOnline(true);
      const t = setTimeout(() => setJustCameOnline(false), 3000);
      return () => clearTimeout(t);
    }
  }, [quality]);

  if (quality === 'online' && !justCameOnline) return null;

  if (quality === 'online' && justCameOnline) {
    return (
      <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-950/40 border-b border-emerald-200/60 dark:border-emerald-900/40 animate-in fade-in slide-in-from-top-1 duration-200">
        <Wifi className="w-3.5 h-3.5 text-emerald-500" />
        <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          Back online
        </span>
      </div>
    );
  }

  if (quality === 'poor') {
    return (
      <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200/60 dark:border-amber-900/40 animate-in fade-in slide-in-from-top-1 duration-200">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
        <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-300">
          Poor connection
        </span>
      </div>
    );
  }

  // offline
  return (
    <div className="shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-950/40 border-b border-red-200/60 dark:border-red-900/40 animate-in fade-in slide-in-from-top-1 duration-200">
      <WifiOff className="w-3.5 h-3.5 text-red-500" />
      <span className="text-[11px] font-semibold text-red-700 dark:text-red-300">
        No internet · Trying to reconnect…
      </span>
    </div>
  );
};
