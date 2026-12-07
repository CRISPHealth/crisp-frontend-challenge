import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit';
import type { Todo } from '../types/todo';

// One entry per Add/Delete so it can be undone and redone
interface HistoryEntry {
  action: 'add' | 'delete';
  todo: Todo;
}

export interface TodosState {
  items: Todo[];
  filter: string; // 'All' or a category name
  undoStack: HistoryEntry[];
  redoStack: HistoryEntry[];
}

const DAY = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * DAY).toISOString().slice(0, 10);

function makeSeed(id: string, title: string, category: string, dueDays: number | null, doneAfterDays: number | null): Todo {
  const createdAt = Date.now() - 3 * DAY;
  return {
    id,
    title,
    category,
    dueDate: dueDays === null ? '' : daysFromNow(dueDays),
    completed: doneAfterDays !== null,
    createdAt,
    completedAt: doneAfterDays === null ? null : createdAt + doneAfterDays * DAY,
  };
}

// Starter data: two tasks for every category
const seedTodos: Todo[] = [
  makeSeed('1', 'Review pull requests', 'Work', 2, null),
  makeSeed('2', 'Send weekly status report', 'Work', -1, 1),
  makeSeed('3', 'Renew passport', 'Personal', -3, null),
  makeSeed('4', 'Call mom', 'Personal', null, 2),
  makeSeed('5', 'Buy groceries', 'Shopping', 1, null),
  makeSeed('6', 'Order new headphones', 'Shopping', null, 1),
  makeSeed('7', 'Book dentist appointment', 'Health', 5, null),
  makeSeed('8', 'Go for a 30 minute walk', 'Health', null, 1),
  makeSeed('9', 'Clean out the garage', 'Other', 7, null),
  makeSeed('10', 'Water the plants', 'Other', null, 3),
];

export const initialState: TodosState = {
  items: seedTodos,
  filter: 'All',
  undoStack: [],
  redoStack: [],
};

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    addTodo: {
      // prepare builds the new todo so the reducer itself stays pure
      prepare: (title: string, category: string, dueDate: string) => ({
        payload: {
          id: nanoid(),
          title,
          category,
          dueDate,
          completed: false,
          createdAt: Date.now(),
          completedAt: null,
        } as Todo,
      }),
      reducer(state, action: PayloadAction<Todo>) {
        state.items.push(action.payload);
        state.undoStack.push({ action: 'add', todo: action.payload });
        state.redoStack = []; // a new action clears anything that could be redone
      },
    },
    deleteTodo(state, action: PayloadAction<string>) {
      const todo = state.items.find((t) => t.id === action.payload);
      if (!todo) return;
      state.items = state.items.filter((t) => t.id !== todo.id);
      state.undoStack.push({ action: 'delete', todo });
      state.redoStack = [];
    },
    editTodo(state, action: PayloadAction<{ id: string; title: string }>) {
      const todo = state.items.find((t) => t.id === action.payload.id);
      if (todo) todo.title = action.payload.title;
    },
    toggleTodo(state, action: PayloadAction<string>) {
      const todo = state.items.find((t) => t.id === action.payload);
      if (!todo) return;
      todo.completed = !todo.completed;
      todo.completedAt = todo.completed ? Date.now() : null;
    },
    setFilter(state, action: PayloadAction<string>) {
      state.filter = action.payload;
    },
    undo(state) {
      const entry = state.undoStack.pop();
      if (!entry) return;
      if (entry.action === 'add') {
        state.items = state.items.filter((t) => t.id !== entry.todo.id);
      } else {
        state.items.push(entry.todo);
      }
      state.redoStack.push(entry);
    },
    redo(state) {
      const entry = state.redoStack.pop();
      if (!entry) return;
      if (entry.action === 'add') {
        state.items.push(entry.todo);
      } else {
        state.items = state.items.filter((t) => t.id !== entry.todo.id);
      }
      state.undoStack.push(entry);
    },
  },
});

export const { addTodo, deleteTodo, editTodo, toggleTodo, setFilter, undo, redo } = todosSlice.actions;
export default todosSlice.reducer;
