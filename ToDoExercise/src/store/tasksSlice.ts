import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import type { Task, TasksState } from './types'

export const initialState: TasksState = {
  items: [],
  history: { past: [], future: [] },
}

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask: {
      reducer(state, action: PayloadAction<Task>) {
        if (!action.payload.title) return
        state.items.push(action.payload)
        state.history.past.push({ type: 'add', task: action.payload })
        state.history.future = []
      },
      prepare(title: string) {
        const task: Task = {
          id: nanoid(),
          title: title.trim(),
          completed: false,
          createdAt: Date.now(),
          completedAt: null,
        }
        return { payload: task }
      },
    },
    deleteTask(state, action: PayloadAction<string>) {
      const index = state.items.findIndex((t) => t.id === action.payload)
      if (index === -1) return
      const [task] = state.items.splice(index, 1)
      state.history.past.push({ type: 'delete', task, index })
      state.history.future = []
    },
    editTask(state, action: PayloadAction<{ id: string; title: string }>) {
      const title = action.payload.title.trim()
      if (!title) return // empty edit keeps original title

      const task = state.items.find((t) => t.id === action.payload.id)
      if (task) task.title = title
    },
    toggleTask: {
      reducer(state, action: PayloadAction<{ id: string; now: number }>) {
        const task = state.items.find((t) => t.id === action.payload.id)
        if (!task) return

        task.completed = !task.completed
        task.completedAt = task.completed ? action.payload.now : null
      },
      prepare(id: string) {
        return { payload: { id, now: Date.now() } }
      },
    },
    undo(state) {
      const entry = state.history.past.pop()
      if (!entry) return

      switch (entry.type) {
        case 'add': {
          const index = state.items.findIndex((t) => t.id === entry.task.id)
          if (index !== -1) {
            // save task in case it was edited
            entry.task = { ...state.items[index] }
            state.items.splice(index, 1)
          }
          break
        }
        case 'delete': {
          const index = Math.min(entry.index, state.items.length)
          state.items.splice(index, 0, entry.task)
          break
        }
      }

      state.history.future.push(entry)
    },
    redo(state) {
      const entry = state.history.future.pop()
      if (!entry) return

      switch (entry.type) {
        case 'add': {
          state.items.push(entry.task)
          break
        }
        case 'delete': {
          const index = state.items.findIndex((t) => t.id === entry.task.id)
          if (index !== -1) {
            const [task] = state.items.splice(index, 1)
            entry.task = task
            entry.index = index
          }
          break
        }
      }

      state.history.past.push(entry)
    },
  },
})

export const { addTask, deleteTask, editTask, toggleTask, undo, redo } =
  tasksSlice.actions
export default tasksSlice.reducer
