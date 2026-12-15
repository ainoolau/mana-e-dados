import { useCallback, useEffect, useState } from 'react';
import type { FabFormat } from '../../types/fab';

export function getDefaultRoundSeconds(format: FabFormat): number {
  return format === 'blitz' ? 30 * 60 : 50 * 60;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Round timer hook for Flesh and Blood Armory/CC (50m) and Blitz (30m) matches.
 */
export function useRoundTimer(format: FabFormat) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getDefaultRoundSeconds(format),
  );
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isRunning) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const toggle = useCallback(() => {
    setIsRunning((prev) => !prev);
  }, []);

  const reset = useCallback(
    (nextFormat?: FabFormat) => {
      setIsRunning(false);
      setSecondsLeft(getDefaultRoundSeconds(nextFormat ?? format));
    },
    [format],
  );

  return {
    secondsLeft,
    formattedTime: formatTimerSeconds(secondsLeft),
    isRunning,
    isLowTime: secondsLeft > 0 && secondsLeft <= 5 * 60,
    isExpired: secondsLeft === 0,
    toggle,
    reset,
  };
}
