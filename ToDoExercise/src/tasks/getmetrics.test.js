import { expect, test } from '@jest/globals'
import { getMetrics } from './getmetrics.js'

test('counts open tasks and averages only completed durations', () => {
  expect(getMetrics([
    { createdAt: 1000, completedAt: 3000 },
    { createdAt: 1000, completedAt: 5000 },
    { createdAt: 0, completedAt: null },
  ])).toEqual({ completed: 2, open: 1, average: 3000 })
})