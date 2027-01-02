import { describe, expect, it } from 'vitest';
import { calculateStreak, currentStreak, filterResults } from './progress';

describe('streaks', () => {
  it('starts, holds, extends and restarts', () => {
    expect(calculateStreak(null, 0, '2026-12-31')).toBe(1);
    expect(calculateStreak('2026-12-31', 3, '2026-12-31')).toBe(3);
    expect(calculateStreak('2026-12-31', 3, '2027-01-01')).toBe(4);
    expect(calculateStreak('2026-12-29', 3, '2026-12-31')).toBe(1);
  });
  it('shows zero after a missed day', () => {
    const now = new Date(2026, 11, 31, 12);
    expect(currentStreak('2026-12-30', 5, now)).toBe(5);
    expect(currentStreak('2026-12-29', 5, now)).toBe(0);
    expect(currentStreak(null, 5, now)).toBe(0);
  });
});

describe('leaderboard filters', () => {
  const now = new Date(2026, 11, 31, 12);
  const ago = (days: number) => ({ date: new Date(now.getTime() - days * 86400000).toISOString() });
  const results = [ago(0), ago(3), ago(20), ago(90), { date: 'bad' }];
  it('filters by period and drops invalid dates', () => {
    expect(filterResults(results, 'daily', now)).toHaveLength(1);
    expect(filterResults(results, 'weekly', now)).toHaveLength(2);
    expect(filterResults(results, 'monthly', now)).toHaveLength(3);
    expect(filterResults(results, 'alltime', now)).toHaveLength(4);
  });
});
