import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from './index'

export const selectTasks = (state: RootState) => state.tasks.items
export const selectCanUndo = (state: RootState) =>
  state.tasks.history.past.length > 0
export const selectCanRedo = (state: RootState) =>
  state.tasks.history.future.length > 0

export const selectDisplayTasks = createSelector([selectTasks], (tasks) => [
  ...tasks.filter((t) => !t.completed),
  ...tasks
    .filter((t) => t.completed)
    .sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0)), // most recently completed first
])

export const selectCompletedCount = createSelector(
  [selectTasks],
  (tasks) => tasks.filter((t) => t.completed).length,
)

export const selectOpenCount = createSelector(
  [selectTasks],
  (tasks) => tasks.filter((t) => !t.completed).length,
)

export const selectAverageDurationMs = createSelector(
  [selectTasks],
  (tasks) => {
    const durations: number[] = []
    for (const t of tasks) {
      if (t.completed && t.completedAt !== null) {
        durations.push(t.completedAt - t.createdAt)
      }
    }

    if (durations.length === 0) return null
    const total = durations.reduce((sum, d) => sum + d, 0)
    return total / durations.length
  },
)
