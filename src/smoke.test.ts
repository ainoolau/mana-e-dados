import { describe, expect, it } from 'vitest';

describe('scaffold environment', () => {
  it('runs vitest with jsdom environment available', () => {
    expect(typeof window).toBe('object');
    expect(typeof document).toBe('object');
  });
});
