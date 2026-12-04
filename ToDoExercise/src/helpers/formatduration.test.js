import { expect, test } from '@jest/globals'
import { formatDuration } from './formatduration.js'

test('formats durations in whole minutes, hours, and days', () => {
  expect([null, 500, 59999, 60000, 3599999, 3600000, 3660000, 86399999, 86400000, 93780000, 176520000].map(formatDuration)).toEqual([
    '—', 'Under a minute', 'Under a minute', '1 min', '59 min', '1 hr 0 min', '1 hr 1 min',
    '23 hr 59 min', '1 day 0 hr 0 min', '1 day 2 hr 3 min', '2 days 1 hr 2 min',
  ])
})