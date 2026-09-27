// NEXO Push Notification & Audio Alert System

// Synthesize pleasant ambient notification chime without external mp3 files
export function playNotificationChime() {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Gentle high melody chime: 587.33Hz (D5) -> 880Hz (A5)
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.12);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.36);
  } catch (e) {
    // Audio context may be restricted by autoplay policy before user gesture
  }
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return 'denied';
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (err) {
    console.warn('Failed to request notification permission:', err);
    return 'denied';
  }
}

export interface PushOptions {
  body?: string;
  tag?: string;
  data?: any;
  silent?: boolean;
}

export function sendPushNotification(title: string, options: PushOptions = {}) {
  // Always play gentle in-app chime if not muted
  if (!options.silent) {
    playNotificationChime();
  }

  // Mobile vibration feedback
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([120, 60, 120]);
    } catch (e) {
      // ignore
    }
  }

  // Native Browser Notification
  if (!isNotificationSupported()) return;

  if (Notification.permission === 'granted') {
    try {
      const n = new Notification(title, {
        body: options.body || '',
        icon: '/logo.png',
        badge: '/logo.png',
        tag: options.tag || 'nexo-alert',
        silent: true, // We handle our own pleasant web-audio chime
      });

      n.onclick = () => {
        window.focus();
        n.close();
      };

      setTimeout(() => {
        try {
          n.close();
        } catch (e) {}
      }, 5000);
    } catch (err) {
      console.warn('Failed to show native browser notification:', err);
    }
  }
}
