import { useState, useEffect } from 'react';

interface WakeLockSentinelLike {
  released: boolean;
  release(): Promise<void>;
}

export function useWakeLock(enabled: boolean): { isSupported: boolean; isActive: boolean } {
  const [isSupported] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return 'wakeLock' in navigator;
  });
  const [isActive, setIsActive] = useState<boolean>(false);

  useEffect(() => {
    if (!enabled || !isSupported) {
      setIsActive(false);
      return;
    }

    let sentinel: WakeLockSentinelLike | null = null;
    let isMounted = true;

    const requestLock = async () => {
      try {
        const nav = navigator as unknown as {
          wakeLock?: {
            request(type: 'screen'): Promise<WakeLockSentinelLike>;
          };
        };
        if (nav.wakeLock && typeof nav.wakeLock.request === 'function') {
          sentinel = await nav.wakeLock.request('screen');
          if (isMounted) {
            setIsActive(true);
          }
        }
      } catch {
        if (isMounted) {
          setIsActive(false);
        }
      }
    };

    requestLock();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabled) {
        requestLock();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (sentinel && !sentinel.released) {
        sentinel.release().catch(() => {});
      }
      setIsActive(false);
    };
  }, [enabled, isSupported]);

  return { isSupported, isActive };
}
