import { expect, test } from '@jest/globals'
import { taskReducer } from './taskreducer.js'

test('undo restores a deleted task with its category and original position', () => {
  const first = { id: 'first', title: 'First', category: 'Work' }
  const second = { id: 'second', title: 'Second' }
  const state = { tasks: [first, second], undo: null }
  const deleted = taskReducer(state, { type: 'todo/delete', id: first.id })

  expect(deleted.tasks).toEqual([second])
  expect(taskReducer(deleted, { type: 'todo/undo' })).toEqual(state)
})

test('todo/edit updates only the matching task and preserves the pending undo', () => {
  const target = { id: 'target', title: 'Old title', dueDate: null, category: 'Work', createdAt: 1000, completedAt: 2000 }
  const other = { id: 'other', title: 'Other task' }
  const undo = { type: 'remove', id: other.id }
  const updates = { title: 'New title', dueDate: '2026-12-15', category: 'Personal' }

  const edited = taskReducer({ tasks: [target, other], undo }, { type: 'todo/edit', id: target.id, ...updates })

  expect(edited.tasks[0]).toEqual({ ...target, ...updates })
  expect(edited.tasks[1]).toBe(other)
  expect(edited.undo).toBe(undo)
})

test('todo/toggle completes and reopens only the matching task', () => {
  const target = { id: 'target', title: 'Target task', createdAt: 1000, completedAt: null }
  const other = { id: 'other', title: 'Other task', completedAt: null }
  const undo = { type: 'remove', id: other.id }

  const completed = taskReducer({ tasks: [target, other], undo }, { type: 'todo/toggle', id: target.id, now: 2000 })
  expect(completed.tasks[0]).toEqual({ ...target, completedAt: 2000 })
  expect(completed.tasks[1]).toBe(other)
  expect(completed.undo).toBe(undo)

  const reopened = taskReducer(completed, { type: 'todo/toggle', id: target.id, now: 3000 })
  expect(reopened.tasks[0]).toEqual(target)
  expect(reopened.tasks[1]).toBe(other)
  expect(reopened.undo).toBe(undo)
})