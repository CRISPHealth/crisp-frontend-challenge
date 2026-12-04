import { configureStore } from '@reduxjs/toolkit'
import { taskReducer } from './tasks'

const storageKey = 'todoexercise.tasks'

const loadTodoState = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))

    if (Array.isArray(saved)) return { tasks: saved, undo: null }

    if (!Array.isArray(saved?.tasks)) return undefined

    const { tasks, undo } = saved
    const canUndoAdd = undo?.type === 'remove' && typeof undo.id === 'string'
    const canUndoDelete = undo?.type === 'restore'
      && typeof undo.task?.id === 'string'
      && Number.isInteger(undo.index) && undo.index >= 0

    return { tasks, undo: canUndoAdd || canUndoDelete ? undo : null }
  } catch {
    return undefined
  }
}

export const store = configureStore({
  reducer: { todo: taskReducer },
  preloadedState: { todo: loadTodoState() },
})

const storeVars = {
  lastSavedState: store.getState().todo
}

store.subscribe(() => {
  const todo = store.getState().todo

  if (todo === storeVars.lastSavedState) return

  try {
    localStorage.setItem(storageKey, JSON.stringify(todo))
    storeVars.lastSavedState = todo
  } catch (error) {
    console.warn('Could not save tasks locally.', error)
  }
})