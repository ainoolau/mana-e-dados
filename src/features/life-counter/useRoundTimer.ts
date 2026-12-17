import { useCallback, useEffect, useState } from 'react';
import type { FabFormat } from '../../types/fab';

export function getDefaultRoundSeconds(format: FabFormat): number {
  return format === 'adult' ? 55 * 60 : 35 * 60;
}

export function formatTimerSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Round timer hook for Flesh and Blood Adult (55m) and Young (35m) matches.
 */
export function useRoundTimer(format: FabFormat, isActiveMatch: boolean) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getDefaultRoundSeconds(format),
  );
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (!isActiveMatch) {
      setIsRunning(false);
    }
  }, [isActiveMatch]);

  useEffect(() => {
    if (!isRunning || !isActiveMatch) {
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
  }, [isRunning, isActiveMatch]);

  const start = useCallback(() => {
    setIsRunning(true);
  }, []);

  const toggle = useCallback(() => {
    if (!isActiveMatch) {
      return;
    }
    setIsRunning((prev) => !prev);
  }, [isActiveMatch]);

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
    isRunning: isRunning && isActiveMatch,
    isPaused: isActiveMatch && !isRunning && secondsLeft > 0,
    isLowTime: secondsLeft > 0 && secondsLeft <= 5 * 60,
    isExpired: secondsLeft === 0,
    start,
    toggle,
    reset,
  };
}
