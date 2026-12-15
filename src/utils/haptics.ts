/**
 * Triggers a short tactile vibration when the Vibration API is available.
 * Fails silently and returns false when unsupported or blocked.
 */
export function triggerHaptic(durationMs = 15): boolean {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') {
    return false;
  }

  try {
    return Boolean(navigator.vibrate(durationMs));
  } catch {
    return false;
  }
}
