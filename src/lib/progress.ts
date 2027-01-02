export type TimeFilter = 'daily' | 'weekly' | 'monthly' | 'alltime';

export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

// Older versions stored a full ISO timestamp; normalize both formats.
function normalizeKey(value: string): string {
  return value.includes('T') ? toDateKey(new Date(value)) : value;
}

function previousDay(key: string): string {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() - 1);
  return toDateKey(date);
}

export function calculateStreak(lastPractice: string | null, previousStreak: number, today: string): number {
  if (!lastPractice) return 1;
  const last = normalizeKey(lastPractice);
  if (last === today) return Math.max(1, previousStreak);
  if (last === previousDay(today)) return Math.max(1, previousStreak) + 1;
  return 1;
}

// The streak to display: zero once a whole day has been missed.
export function currentStreak(lastPractice: string | null, streak: number, now = new Date()): number {
  if (!lastPractice) return 0;
  const last = normalizeKey(lastPractice);
  const today = toDateKey(now);
  return last === today || last === previousDay(today) ? streak : 0;
}

export function filterResults<T extends { date: string }>(results: T[], filter: TimeFilter, now = new Date()): T[] {
  const days = { daily: 0, weekly: 7, monthly: 30, alltime: Infinity }[filter];
  return results.filter(result => {
    const date = new Date(result.date);
    if (Number.isNaN(date.getTime())) return false;
    if (filter === 'daily') return toDateKey(date) === toDateKey(now);
    return now.getTime() - date.getTime() <= days * 24 * 60 * 60 * 1000;
  });
}
