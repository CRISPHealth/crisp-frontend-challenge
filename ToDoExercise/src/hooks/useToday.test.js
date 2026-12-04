import { expect, jest, test } from '@jest/globals'
import { act, renderHook } from '@testing-library/react'
import { useToday } from './useToday.js'

test('updates the local date when midnight passes', () => {
  jest.useFakeTimers()
  jest.setSystemTime(new Date(2026, 0, 2, 23, 59, 59))
  const { result, unmount } = renderHook(() => useToday())
  try {
    expect(result.current).toBe('2026-01-02')
    act(() => jest.advanceTimersByTime(1000))
    expect(result.current).toBe('2026-01-03')
  } finally {
    unmount()
    jest.useRealTimers()
  }
})