import { useEffect, useRef, useState } from 'react';
import { triggerHaptic } from '../../utils/haptics';
import { pickRandomWinnerId } from './lifeCounterHelpers';

export interface TouchPoint {
  id: number;
  x: number;
  y: number;
  colorIndex: number;
}

export interface DrawResult {
  winner: TouchPoint;
  singleTouchNotice: boolean;
}

const HOLD_DURATION_MS = 1500;

/**
 * Manages concurrent pointer tracking and delayed random winner selection.
 */
export function useMultiTouchDraw(paletteSize: number) {
  const [activePoints, setActivePoints] = useState<Record<number, TouchPoint>>({});
  const [stabilityVersion, setStabilityVersion] = useState<number>(0);
  const [result, setResult] = useState<DrawResult | null>(null);

  const colorCounterRef = useRef<number>(0);
  const pointsRef = useRef<Record<number, TouchPoint>>({});
  pointsRef.current = activePoints;

  useEffect(() => {
    if (result !== null) {
      return;
    }

    const activeIds = Object.keys(pointsRef.current).map(Number);
    if (activeIds.length === 0) {
      return;
    }

    const timer = setTimeout(() => {
      const currentPoints = pointsRef.current;
      const currentIds = Object.keys(currentPoints).map(Number);
      const winnerId = pickRandomWinnerId(currentIds);
      const winner = winnerId !== null ? currentPoints[winnerId] : undefined;
      if (!winner) {
        return;
      }
      triggerHaptic(40);
      setResult({
        winner,
        singleTouchNotice: currentIds.length === 1,
      });
    }, HOLD_DURATION_MS);

    return () => clearTimeout(timer);
  }, [stabilityVersion, result]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (result !== null) {
      return;
    }
    const colorIndex = colorCounterRef.current % paletteSize;
    colorCounterRef.current += 1;

    setActivePoints((prev) => ({
      ...prev,
      [event.pointerId]: {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        colorIndex,
      },
    }));
    setStabilityVersion((v) => v + 1);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (result !== null) {
      return;
    }
    setActivePoints((prev) => {
      const existing = prev[event.pointerId];
      if (!existing) {
        return prev;
      }
      return {
        ...prev,
        [event.pointerId]: { ...existing, x: event.clientX, y: event.clientY },
      };
    });
  };

  const handlePointerRemove = (event: React.PointerEvent<HTMLDivElement>) => {
    setActivePoints((prev) => {
      if (!(event.pointerId in prev)) {
        return prev;
      }
      const next = { ...prev };
      delete next[event.pointerId];
      return next;
    });
    if (result === null) {
      setStabilityVersion((v) => v + 1);
    }
  };

  const resetDraw = () => {
    triggerHaptic(15);
    setActivePoints({});
    setResult(null);
    setStabilityVersion((v) => v + 1);
  };

  return {
    activeList: Object.values(activePoints),
    result,
    handlePointerDown,
    handlePointerMove,
    handlePointerRemove,
    resetDraw,
  };
}
