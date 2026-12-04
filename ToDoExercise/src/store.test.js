import { expect, jest, test } from '@jest/globals'

test('loads legacy tasks and restores undo for additions and deletions after reload', async () => {
  const key = 'todoexercise.tasks'
  const saved = { id: 'saved', title: 'Saved task', createdAt: 0, completedAt: null }
  const added = { id: 'added', title: 'New task', category: 'Work', createdAt: 1, completedAt: null }
  localStorage.setItem(key, JSON.stringify([saved]))

  await jest.isolateModulesAsync(async () => {
    const { store } = await import('./store.js')
    expect(store.getState().todo).toEqual({ tasks: [saved], undo: null })
    store.dispatch({ type: 'todo/add', task: added })
  })

  await jest.isolateModulesAsync(async () => {
    const { store } = await import('./store.js')
    expect(store.getState().todo).toEqual({ tasks: [saved, added], undo: { type: 'remove', id: added.id } })
    store.dispatch({ type: 'todo/undo' })
    expect(store.getState().todo).toEqual({ tasks: [saved], undo: null })
    store.dispatch({ type: 'todo/add', task: added })
    store.dispatch({ type: 'todo/delete', id: saved.id })
  })

  await jest.isolateModulesAsync(async () => {
    const { store } = await import('./store.js')
    expect(store.getState().todo).toEqual({
      tasks: [added],
      undo: { type: 'restore', task: saved, index: 0 },
    })
    store.dispatch({ type: 'todo/undo' })
    expect(JSON.parse(localStorage.getItem(key))).toEqual({ tasks: [saved, added], undo: null })
  })
})