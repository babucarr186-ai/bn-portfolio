import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const start = Date.parse('2026-12-31T23:00:00Z');
const end = Date.parse('2027-01-03T23:00:00Z');
const key = 'uncle-apple-new-year-2027-seen';

describe('New Year 2027 greeting', () => {
  let celebrate;
  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(start - 1);
    localStorage.clear();
    sessionStorage.clear();
    document.body.innerHTML = '';
    window.matchMedia = vi.fn(() => ({ matches: false }));
    ({ celebrateNewYear: celebrate } = await import('./new-year-2027.js'));
  });
  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });
  it('only shows within the approved window', () => {
    expect(celebrate(start - 1)).toBe(false);
    expect(celebrate(end)).toBe(false);
    expect(celebrate(start)).toBe(true);
    expect(document.querySelector('.ua-new-year__card').textContent).toContain('Happy New Year 2027!');
    expect(document.querySelectorAll('.ua-new-year__confetti i')).toHaveLength(32);
    expect(localStorage.getItem(key)).toBe('1');
  });
  it('dismisses after five seconds, once per browser', () => {
    expect(celebrate(start)).toBe(true);
    vi.advanceTimersByTime(4999);
    expect(document.getElementById('ua-new-year-2027')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(document.getElementById('ua-new-year-2027')).toBeNull();
    expect(celebrate(start + 6000)).toBe(false);
  });
  it('does not show confetti when reduced motion is enabled', () => {
    window.matchMedia = vi.fn(() => ({ matches: true }));
    expect(celebrate(start)).toBe(true);
    expect(document.querySelector('.ua-new-year__confetti')).toBeNull();
    expect(document.querySelector('[role=status]')).not.toBeNull();
  });
  it('expires even when opened immediately before the cutoff', () => {
    expect(celebrate(end - 100)).toBe(true);
    vi.advanceTimersByTime(100);
    expect(document.getElementById('ua-new-year-2027')).toBeNull();
  });
  it('works if persistent storage is blocked', () => {
    const original = Object.getOwnPropertyDescriptor(window, 'localStorage');
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new Error('blocked'); } });
    try {
      expect(celebrate(start)).toBe(true);
      expect(sessionStorage.getItem(key)).toBe('1');
      expect(celebrate(start+1)).toBe(false);
    } finally { Object.defineProperty(window, 'localStorage', original); }
  });
});
