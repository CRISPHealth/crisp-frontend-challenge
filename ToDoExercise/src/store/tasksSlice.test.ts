import reducer, {
  addTask,
  deleteTask,
  editTask,
  toggleTask,
  undo,
  redo,
  initialState,
} from './tasksSlice'
import type { TasksState } from './types'

type Action = Parameters<typeof reducer>[1]

const run = (...actions: Action[]) => actions.reduce(reducer, initialState)
const titles = (state: TasksState) => state.items.map((t) => t.title)

describe('adding, editing and deleting', () => {
  it('adds an open task with a trimmed title', () => {
    const state = run(addTask('  Buy milk  '))
    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toMatchObject({
      title: 'Buy milk',
      completed: false,
      completedAt: null,
    })
  })

  it('ignores empty and whitespace-only titles', () => {
    const state = run(addTask(''), addTask('   '))
    expect(state.items).toHaveLength(0)
  })

  it('deletes a task', () => {
    const a = addTask('A')
    const state = run(a, addTask('B'), deleteTask(a.payload.id))
    expect(titles(state)).toEqual(['B'])
  })

  it('edits a task title', () => {
    const a = addTask('A')
    const state = run(a, editTask({ id: a.payload.id, title: 'Renamed' }))
    expect(titles(state)).toEqual(['Renamed'])
  })

  it('keeps the original title when an edit is empty', () => {
    const a = addTask('A')
    const state = run(a, editTask({ id: a.payload.id, title: '   ' }))
    expect(titles(state)).toEqual(['A'])
  })
})

describe('completing', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2026-01-01T10:00:00Z'))
  })
  afterEach(() => jest.useRealTimers())

  it('records the completion time', () => {
    const a = addTask('A') // created at 10:00
    jest.setSystemTime(new Date('2026-01-01T10:05:00Z'))
    const state = run(a, toggleTask(a.payload.id)) // completed at 10:05
    expect(state.items[0]).toMatchObject({
      completed: true,
      completedAt: Date.parse('2026-01-01T10:05:00Z'),
    })
  })

  it('clears the completion time when a task is reopened', () => {
    const a = addTask('A')
    const state = run(a, toggleTask(a.payload.id), toggleTask(a.payload.id))
    expect(state.items[0]).toMatchObject({
      completed: false,
      completedAt: null,
    })
  })
})

describe('undo and redo', () => {
  it('undo removes the most recently added task', () => {
    const state = run(addTask('A'), addTask('B'), undo())
    expect(titles(state)).toEqual(['A'])
  })

  it('undo restores a deleted task at its original position', () => {
    const a = addTask('A')
    const b = addTask('B')
    const c = addTask('C')
    const state = run(a, b, c, deleteTask(b.payload.id), undo())
    expect(titles(state)).toEqual(['A', 'B', 'C'])
  })

  it('redo re-applies an undone action', () => {
    const a = addTask('A')
    const state = run(a, undo(), redo())
    expect(state.items).toEqual([a.payload])
  })

  it('a new add after an undo clears redo', () => {
    const state = run(addTask('A'), undo(), addTask('B'), redo())
    expect(titles(state)).toEqual(['B'])
    expect(state.history.future).toHaveLength(0)
  })
})
