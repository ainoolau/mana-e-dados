import { useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../../utils/haptics';

const DELTA_DISPLAY_MS = 1800;
const LONG_PRESS_MS = 380;

/**
 * Manages tap (+-1) and long-press (+-5) life touch zones with transient delta feedback.
 */
export function useLifeTouchZones(onCommitDelta: (delta: number) => void) {
  const [pendingDelta, setPendingDelta] = useState(0);
  const [pulseSide, setPulseSide] = useState<'minus' | 'plus' | null>(null);

  const deltaTimerRef = useRef<number | null>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const holdTriggeredRef = useRef(false);

  useEffect(() => {
    return () => {
      if (deltaTimerRef.current !== null) window.clearTimeout(deltaTimerRef.current);
      if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    };
  }, []);

  const applyDelta = (delta: number, isHold: boolean) => {
    triggerHaptic(isHold ? 30 : 15);
    onCommitDelta(delta);
    setPendingDelta((prev) => prev + delta);
    setPulseSide(delta < 0 ? 'minus' : 'plus');

    if (deltaTimerRef.current !== null) window.clearTimeout(deltaTimerRef.current);
    deltaTimerRef.current = window.setTimeout(() => {
      setPendingDelta(0);
      deltaTimerRef.current = null;
    }, DELTA_DISPLAY_MS);

    if (pulseTimerRef.current !== null) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setPulseSide(null);
      pulseTimerRef.current = null;
    }, 240);
  };

  const startPress = (direction: -1 | 1) => {
    holdTriggeredRef.current = false;
    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      holdTriggeredRef.current = true;
      applyDelta(direction * 5, true);
    }, LONG_PRESS_MS);
  };

  const endPress = (direction: -1 | 1) => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (!holdTriggeredRef.current) {
      applyDelta(direction, false);
    }
  };

  const cancelPress = () => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  return {
    pendingDelta,
    pulseSide,
    startPress,
    endPress,
    cancelPress,
  };
}
