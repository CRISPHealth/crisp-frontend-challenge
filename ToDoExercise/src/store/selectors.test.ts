import type { RootState } from './index'
import type { Task } from './types'
import {
  selectAverageDurationMs,
  selectCompletedCount,
  selectDisplayTasks,
  selectOpenCount,
} from './selectors'

const task = (over: Partial<Task>): Task => ({
  id: 'x',
  title: 'x',
  completed: false,
  createdAt: 0,
  completedAt: null,
  ...over,
})

const stateWith = (items: Task[]): RootState => ({
  tasks: { items, history: { past: [], future: [] } },
})

// A and C completed (C more recently); B and D open.
const mixed = stateWith([
  task({
    id: '1',
    title: 'A',
    completed: true,
    createdAt: 0,
    completedAt: 1_000,
  }),
  task({ id: '2', title: 'B' }),
  task({
    id: '3',
    title: 'C',
    completed: true,
    createdAt: 1_000,
    completedAt: 4_000,
  }),
  task({ id: '4', title: 'D' }),
])

it('lists open tasks in creation order, then completed tasks newest first', () => {
  expect(selectDisplayTasks(mixed).map((t) => t.title)).toEqual([
    'B',
    'D',
    'C',
    'A',
  ])
})

it('counts completed and open tasks', () => {
  expect(selectCompletedCount(mixed)).toBe(2)
  expect(selectOpenCount(mixed)).toBe(2)
})

it('averages creation-to-completion time over completed tasks only', () => {
  expect(selectAverageDurationMs(mixed)).toBe(2_000)
})

it('returns null for the average when no tasks are completed', () => {
  expect(selectAverageDurationMs(stateWith([task({})]))).toBeNull()
})
