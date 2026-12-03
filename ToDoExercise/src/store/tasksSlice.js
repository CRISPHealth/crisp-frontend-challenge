import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  tasks: [],
  categories: ['No Category'],
  history: [],
  redoHistory: [],
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    addTask(state, action) {
      const trimmed = action.payload.trim();
      if (!trimmed) return;

      const newTask = {
        id: crypto.randomUUID(),
        name: trimmed,
        completed: false,
        category: 'No Category',
        dueDate: null,
        createdAt: Date.now(),
        completedAt: null,
      };
      state.tasks.push(newTask);
      state.history.push({ type: 'add', task: newTask });
      state.redoHistory = [];
    },
    toggleComplete(state, action) {
      const task = state.tasks.find((t) => t.id === action.payload);
      if (!task) return;

      const nextCompleted = !task.completed;
      task.completed = nextCompleted;
      task.completedAt = nextCompleted ? Date.now() : null;
    },
    editTaskName(state, action) {
      const { id, name } = action.payload;
      const trimmed = name.trim();
      if (!trimmed) return;

      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.name = trimmed;
      }
    },
    deleteTask(state, action) {
      const index = state.tasks.findIndex((t) => t.id === action.payload);
      if (index === -1) return;

      const [deletedTask] = state.tasks.splice(index, 1);
      state.history.push({ type: 'delete', task: deletedTask, index });
      state.redoHistory = [];
    },
    addCategory(state, action) {
      const trimmed = action.payload.trim();
      if (!trimmed || state.categories.includes(trimmed)) return;
      state.categories.push(trimmed);
    },
    changeTaskCategory(state, action) {
      const { id, category } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.category = category;
      }
    },
    changeTaskDueDate(state, action) {
      const { id, dueDate } = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.dueDate = dueDate || null;
      }
    },
    undo(state) {
      if (state.history.length === 0) return;

      const lastAction = state.history.pop();
      if (lastAction.type === 'add') {
        state.tasks = state.tasks.filter((t) => t.id !== lastAction.task.id);
      } else if (lastAction.type === 'delete') {
        const insertIndex = Math.min(lastAction.index, state.tasks.length);
        state.tasks.splice(insertIndex, 0, lastAction.task);
      }
      state.redoHistory.push(lastAction);
    },
    redo(state) {
      if (state.redoHistory.length === 0) return;

      const actionToRedo = state.redoHistory.pop();
      if (actionToRedo.type === 'add') {
        state.tasks.push(actionToRedo.task);
      } else if (actionToRedo.type === 'delete') {
        state.tasks = state.tasks.filter((t) => t.id !== actionToRedo.task.id);
      }
      state.history.push(actionToRedo);
    },
  },
});

export const {
  addTask,
  toggleComplete,
  editTaskName,
  deleteTask,
  addCategory,
  changeTaskCategory,
  changeTaskDueDate,
  undo,
  redo,
} = tasksSlice.actions;
export default tasksSlice.reducer;
