import { createSelector, createSlice, nanoid } from "@reduxjs/toolkit";
import { toDateString } from "./dueDate";

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const NOW = Date.now();

// Sample items with timestamps. doneAfterMinutes = null means still open;
// dueInDays is relative to today (negative = already past), null = no due date.
const seed = (id, text, hoursAgo, doneAfterMinutes, dueInDays = null) => {
  const createdAt = NOW - hoursAgo * HOUR;
  let dueDate = null;
  if (dueInDays !== null) {
    const d = new Date(NOW);
    d.setDate(d.getDate() + dueInDays);
    dueDate = toDateString(d);
  }
  return {
    id,
    text,
    done: doneAfterMinutes !== null,
    createdAt,
    completedAt: doneAfterMinutes !== null ? createdAt + doneAfterMinutes * MINUTE : null,
    dueDate,
  };
};

const initialState = {
  items: [
    seed("1", "Reply to Dana about Thursday's schedule", 3, null, -2),
    seed("2", "Book dentist appointment", 2, null, 3),
    seed("3", "Pick up dry cleaning", 5, 45, -1),
    seed("4", "Draft the Q1 project outline", 1, null),
    seed("5", "Water the plants", 4, 30),
  ],
  draft: "",
  draftDueDate: "", // due date chosen for the item being added ("" = none)
  filter: "all", // "all" | "active" | "done"
  editingId: null, // id of the item being renamed, if any
  editDraft: "", // text in the rename field
  editDueDate: "", // due date in the edit field ("" = none)
  lastDeleted: null, // { item, index } of the most recently deleted item, for Undo
};

const todosSlice = createSlice({
  name: "todos",
  initialState,
  reducers: {
    draftChanged(state, action) {
      state.draft = action.payload;
    },
    draftDueDateChanged(state, action) {
      state.draftDueDate = action.payload;
    },
    todoAdded: {
      reducer(state, action) {
        state.items.unshift({ ...action.payload, done: false, completedAt: null });
        state.draft = "";
        state.draftDueDate = "";
      },
      // Generate the id and timestamp here so the reducer itself stays pure
      prepare(text, dueDate = null) {
        return {
          payload: { id: nanoid(), text, createdAt: Date.now(), dueDate: dueDate || null },
        };
      },
    },
    todoToggled: {
      reducer(state, action) {
        const todo = state.items.find((t) => t.id === action.payload.id);
        if (!todo) return;
        todo.done = !todo.done;
        todo.completedAt = todo.done ? action.payload.at : null;
      },
      prepare(id) {
        return { payload: { id, at: Date.now() } };
      },
    },
    todoDeleted(state, action) {
      const index = state.items.findIndex((t) => t.id === action.payload);
      if (index === -1) return;
      // Remember the item and where it was so it can be put back
      state.lastDeleted = { item: { ...state.items[index] }, index };
      state.items.splice(index, 1);
      if (state.editingId === action.payload) {
        state.editingId = null;
        state.editDraft = "";
        state.editDueDate = "";
      }
    },
    todoRestored(state) {
      const deleted = state.lastDeleted;
      if (!deleted) return;
      state.lastDeleted = null;
      if (state.items.some((t) => t.id === deleted.item.id)) return;
      state.items.splice(Math.min(deleted.index, state.items.length), 0, deleted.item);
    },
    undoDismissed(state) {
      state.lastDeleted = null;
    },
    completedCleared(state) {
      state.items = state.items.filter((t) => !t.done);
      if (!state.items.some((t) => t.id === state.editingId)) {
        state.editingId = null;
        state.editDraft = "";
        state.editDueDate = "";
      }
    },
    editStarted(state, action) {
      const todo = state.items.find((t) => t.id === action.payload);
      if (!todo) return;
      state.editingId = todo.id;
      state.editDraft = todo.text;
      state.editDueDate = todo.dueDate || "";
    },
    editDraftChanged(state, action) {
      state.editDraft = action.payload;
    },
    editDueDateChanged(state, action) {
      state.editDueDate = action.payload;
    },
    editCancelled(state) {
      state.editingId = null;
      state.editDraft = "";
      state.editDueDate = "";
    },
    editSaved(state) {
      const text = state.editDraft.trim();
      if (!text) return; // keep editing until there is a name
      const todo = state.items.find((t) => t.id === state.editingId);
      if (todo) {
        todo.text = text;
        todo.dueDate = state.editDueDate || null;
      }
      state.editingId = null;
      state.editDraft = "";
      state.editDueDate = "";
    },
    filterChanged(state, action) {
      state.filter = action.payload;
    },
  },
});

export const {
  draftChanged,
  todoAdded,
  todoToggled,
  todoDeleted,
  completedCleared,
  filterChanged,
  editStarted,
  editDraftChanged,
  editCancelled,
  editSaved,
  draftDueDateChanged,
  editDueDateChanged,
  todoRestored,
  undoDismissed,
} = todosSlice.actions;

// Selectors
export const selectTodos = (state) => state.todos.items;
export const selectDraft = (state) => state.todos.draft;
export const selectFilter = (state) => state.todos.filter;
export const selectEditingId = (state) => state.todos.editingId;
export const selectEditDraft = (state) => state.todos.editDraft;
export const selectDraftDueDate = (state) => state.todos.draftDueDate;
export const selectEditDueDate = (state) => state.todos.editDueDate;
export const selectLastDeleted = (state) => state.todos.lastDeleted;

export const selectVisibleTodos = createSelector(
  [selectTodos, selectFilter],
  (items, filter) =>
    items.filter((t) =>
      filter === "all" ? true : filter === "active" ? !t.done : t.done
    )
);

// Counts and average time between creating and completing an item.
// Items without both timestamps are left out of the average.
export const selectMetrics = createSelector([selectTodos], (items) => {
  const completed = items.filter((t) => t.done);
  const durations = completed
    .filter((t) => typeof t.createdAt === "number" && typeof t.completedAt === "number")
    .map((t) => t.completedAt - t.createdAt);
  const total = durations.reduce((sum, d) => sum + d, 0);

  return {
    completed: completed.length,
    open: items.length - completed.length,
    averageDurationMs: durations.length ? total / durations.length : null,
  };
});

export default todosSlice.reducer;
