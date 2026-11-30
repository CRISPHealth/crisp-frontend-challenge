import { formatDuration } from './formatDuration'

const SECOND = 1_000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE

const cases: [number | null, string][] = [
  [null, '—'],
  [999, '<1s'],
  [45 * SECOND, '45s'],
  [3 * MINUTE + 12 * SECOND, '3m 12s'],
  [HOUR + 5 * MINUTE + 10 * SECOND, '1h 5m'],
]

describe('formatDuration', () => {
  it.each(cases)('formats %p as %s', (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected)
  })
})
