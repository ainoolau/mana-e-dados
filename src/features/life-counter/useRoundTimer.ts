import { useCallback, useEffect, useRef, useState } from 'react';
import {
  computeAccumulatedTurnSeconds,
  formatTurnDuration,
} from '../../domain/turnRules';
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

export function getElapsedTurnSeconds(
  turnStartedAt: number | null,
  nowMs = Date.now(),
): number {
  if (turnStartedAt === null || !Number.isFinite(turnStartedAt) || turnStartedAt <= 0) {
    return 0;
  }
  return Math.max(0, Math.floor((nowMs - turnStartedAt) / 1000));
}

export function computeTurnElapsedSeconds(
  turnStartedAt: number | null,
  isActiveMatch: boolean,
  nowMs = Date.now(),
  turnAccumulatedMs = 0,
): number {
  if (!isActiveMatch) {
    return 0;
  }
  return computeAccumulatedTurnSeconds(turnAccumulatedMs, turnStartedAt, nowMs);
}

/**
 * Round timer hook for Flesh and Blood Armory/CC (50m) and Blitz (30m) matches,
 * plus real-time elapsed turn clock synced with accumulated paused ms.
 */
export function useRoundTimer(
  format: FabFormat,
  turnAccumulatedMs: number,
  turnStartedAt: number | null,
  isActiveMatch: boolean,
  onTimeExpired?: () => void,
) {
  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    getDefaultRoundSeconds(format),
  );
  const [isRunning, setIsRunning] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const onTimeExpiredRef = useRef(onTimeExpired);
  onTimeExpiredRef.current = onTimeExpired;
  const hasNotifiedExpirationRef = useRef(false);

  useEffect(() => {
    if (!isActiveMatch) {
      setIsRunning(false);
    }
  }, [isActiveMatch]);

  useEffect(() => {
    if (secondsLeft === 0 && isActiveMatch && !hasNotifiedExpirationRef.current) {
      hasNotifiedExpirationRef.current = true;
      onTimeExpiredRef.current?.();
    }
  }, [secondsLeft, isActiveMatch]);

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

  useEffect(() => {
    if (!isActiveMatch || turnStartedAt === null) {
      return;
    }

    setNowMs(Date.now());
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [turnStartedAt, isActiveMatch]);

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
      hasNotifiedExpirationRef.current = false;
      setIsRunning(false);
      setSecondsLeft(getDefaultRoundSeconds(nextFormat ?? format));
    },
    [format],
  );

  const turnElapsedSeconds = computeTurnElapsedSeconds(
    turnStartedAt,
    isActiveMatch,
    nowMs,
    turnAccumulatedMs,
  );

  return {
    secondsLeft,
    formattedTime: formatTimerSeconds(secondsLeft),
    isRunning: isRunning && isActiveMatch,
    isLowTime: secondsLeft > 0 && secondsLeft <= 5 * 60,
    isExpired: secondsLeft === 0,
    turnElapsedSeconds,
    formattedTurnTime: formatTurnDuration(turnElapsedSeconds),
    start,
    toggle,
    reset,
  };
}
