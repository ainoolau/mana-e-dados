import { afterEach, describe, expect, it, vi } from 'vitest';
import { triggerHaptic } from './haptics';

describe('triggerHaptic', () => {
  const originalVibrate = Object.getOwnPropertyDescriptor(navigator, 'vibrate');

  afterEach(() => {
    vi.restoreAllMocks();
    if (originalVibrate) {
      Object.defineProperty(navigator, 'vibrate', originalVibrate);
    } else {
      Reflect.deleteProperty(navigator, 'vibrate');
    }
  });

  it('calls navigator.vibrate with default duration and returns true when supported', () => {
    const vibrateMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: vibrateMock,
    });

    const result = triggerHaptic();

    expect(result).toBe(true);
    expect(vibrateMock).toHaveBeenCalledTimes(1);
    expect(vibrateMock).toHaveBeenCalledWith(15);
  });

  it('passes custom duration to navigator.vibrate', () => {
    const vibrateMock = vi.fn().mockReturnValue(true);
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: vibrateMock,
    });

    const result = triggerHaptic(30);

    expect(result).toBe(true);
    expect(vibrateMock).toHaveBeenCalledWith(30);
  });

  it('returns false when navigator.vibrate returns false', () => {
    const vibrateMock = vi.fn().mockReturnValue(false);
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: vibrateMock,
    });

    expect(triggerHaptic()).toBe(false);
  });

  it('returns false without throwing when navigator.vibrate is unavailable', () => {
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: undefined,
    });

    expect(() => triggerHaptic()).not.toThrow();
    expect(triggerHaptic()).toBe(false);
  });

  it('returns false without throwing when navigator.vibrate throws an error', () => {
    const vibrateMock = vi.fn(() => {
      throw new Error('Blocked by browser policy');
    });
    Object.defineProperty(navigator, 'vibrate', {
      configurable: true,
      writable: true,
      value: vibrateMock,
    });

    expect(() => triggerHaptic()).not.toThrow();
    expect(triggerHaptic()).toBe(false);
  });
});
