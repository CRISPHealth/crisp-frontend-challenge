import { formatDuration, isOverdue, today } from './dates';

const now = new Date(2026, 5, 15, 12);

describe('dates', () => {
  it('formats today as YYYY-MM-DD', () => {
    expect(today(now)).toBe('2026-06-15');
  });

  it('flags open tasks due before today as overdue', () => {
    expect(isOverdue('2026-06-14', false, now)).toBe(true);
  });

  it('does not flag tasks due today, in the future, completed, or without a date', () => {
    expect(isOverdue('2026-06-15', false, now)).toBe(false);
    expect(isOverdue('2026-06-16', false, now)).toBe(false);
    expect(isOverdue('2026-06-14', true, now)).toBe(false);
    expect(isOverdue('', false, now)).toBe(false);
  });

  it('formats durations', () => {
    expect(formatDuration(null)).toBe('-');
    expect(formatDuration(12_000)).toBe('12s');
    expect(formatDuration(45 * 60_000)).toBe('45m');
    expect(formatDuration(3_600_000 + 5 * 60_000)).toBe('1h 5m');
    expect(formatDuration(86_400_000 * 2 + 3 * 3_600_000)).toBe('2d 3h');
  });
});
