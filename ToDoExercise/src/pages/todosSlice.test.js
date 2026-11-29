import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import reducer, {
  draftDueDateChanged,
  editDueDateChanged,
  editSaved,
  editStarted,
  selectMetrics,
  todoAdded,
  todoDeleted,
  todoRestored,
  todoToggled,
  undoDismissed,
} from "./todosSlice";

const MIN = 60 * 1000;

const stateWith = (items) => ({
  items,
  draft: "",
  draftDueDate: "",
  filter: "all",
  editingId: null,
  editDraft: "",
  editDueDate: "",
  lastDeleted: null,
});

describe("todo timestamps", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(1_000_000));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("stamps createdAt when an item is added", () => {
    const next = reducer(stateWith([]), todoAdded("Walk the dog"));

    expect(next.items[0]).toMatchObject({
      text: "Walk the dog",
      done: false,
      createdAt: 1_000_000,
      completedAt: null,
    });
  });

  it("stamps completedAt when an item is completed", () => {
    const state = stateWith([
      { id: "1", text: "A", done: false, createdAt: 400_000, completedAt: null },
    ]);
    const next = reducer(state, todoToggled("1"));

    expect(next.items[0].done).toBe(true);
    expect(next.items[0].completedAt).toBe(1_000_000);
  });

  it("clears completedAt when an item is reopened", () => {
    const state = stateWith([
      { id: "1", text: "A", done: true, createdAt: 0, completedAt: 500_000 },
    ]);
    const next = reducer(state, todoToggled("1"));

    expect(next.items[0].done).toBe(false);
    expect(next.items[0].completedAt).toBeNull();
  });

  it("stamps a new completedAt each time an item is completed again", () => {
    const state = stateWith([
      { id: "1", text: "A", done: true, createdAt: 0, completedAt: 500_000 },
    ]);

    const reopened = reducer(state, todoToggled("1"));
    expect(reopened.items[0].completedAt).toBeNull();

    vi.setSystemTime(new Date(2_000_000));
    const completedAgain = reducer(reopened, todoToggled("1"));

    expect(completedAgain.items[0].done).toBe(true);
    expect(completedAgain.items[0].completedAt).toBe(2_000_000);
  });
});

describe("selectMetrics", () => {
  const select = (items) => selectMetrics({ todos: stateWith(items) });

  it("counts completed and open items and averages their durations", () => {
    const result = select([
      { id: "1", text: "A", done: true, createdAt: 0, completedAt: 10 * MIN },
      { id: "2", text: "B", done: true, createdAt: 0, completedAt: 30 * MIN },
      { id: "3", text: "C", done: false, createdAt: 0, completedAt: null },
    ]);

    expect(result).toEqual({ completed: 2, open: 1, averageDurationMs: 20 * MIN });
  });

  it("returns a null average when nothing is completed", () => {
    const result = select([
      { id: "1", text: "A", done: false, createdAt: 0, completedAt: null },
    ]);

    expect(result.averageDurationMs).toBeNull();
  });

  it("leaves items without timestamps out of the average", () => {
    const result = select([
      { id: "1", text: "A", done: true, createdAt: 0, completedAt: 10 * MIN },
      { id: "2", text: "B", done: true },
    ]);

    expect(result.completed).toBe(2);
    expect(result.averageDurationMs).toBe(10 * MIN);
  });
});

describe("due dates", () => {
  it("stores the due date on a new item", () => {
    const next = reducer(stateWith([]), todoAdded("Pay rent", "2030-01-15"));
    expect(next.items[0].dueDate).toBe("2030-01-15");
  });

  it("defaults to no due date", () => {
    expect(reducer(stateWith([]), todoAdded("Pay rent")).items[0].dueDate).toBeNull();
    expect(reducer(stateWith([]), todoAdded("Pay rent", "")).items[0].dueDate).toBeNull();
  });

  it("clears the draft due date after an item is added", () => {
    let state = reducer(stateWith([]), draftDueDateChanged("2030-01-15"));
    expect(state.draftDueDate).toBe("2030-01-15");

    state = reducer(state, todoAdded("Pay rent", state.draftDueDate));
    expect(state.draftDueDate).toBe("");
  });

  it("loads, changes and saves a due date when editing", () => {
    let state = stateWith([
      { id: "1", text: "A", done: false, createdAt: 0, completedAt: null, dueDate: "2030-01-15" },
    ]);

    state = reducer(state, editStarted("1"));
    expect(state.editDueDate).toBe("2030-01-15");

    state = reducer(state, editDueDateChanged("2031-02-20"));
    state = reducer(state, editSaved());

    expect(state.items[0].dueDate).toBe("2031-02-20");
    expect(state.editDueDate).toBe("");
  });

  it("removes the due date when the edit field is cleared", () => {
    let state = stateWith([
      { id: "1", text: "A", done: false, createdAt: 0, completedAt: null, dueDate: "2030-01-15" },
    ]);

    state = reducer(state, editStarted("1"));
    state = reducer(state, editDueDateChanged(""));
    state = reducer(state, editSaved());

    expect(state.items[0].dueDate).toBeNull();
  });
});

describe("undo delete", () => {
  const A = { id: "1", text: "A", done: false, createdAt: 0, completedAt: null, dueDate: null };
  const B = { id: "2", text: "B", done: true, createdAt: 0, completedAt: 5, dueDate: "2030-01-01" };
  const C = { id: "3", text: "C", done: false, createdAt: 0, completedAt: null, dueDate: null };

  it("remembers the deleted item and its position", () => {
    const next = reducer(stateWith([A, B, C]), todoDeleted("2"));

    expect(next.items).toEqual([A, C]);
    expect(next.lastDeleted).toEqual({ item: B, index: 1 });
  });

  it("puts the item back where it was and clears the undo", () => {
    let state = reducer(stateWith([A, B, C]), todoDeleted("2"));
    state = reducer(state, todoRestored());

    expect(state.items).toEqual([A, B, C]);
    expect(state.lastDeleted).toBeNull();
  });

  it("puts the item at the end when its old position no longer exists", () => {
    let state = reducer(stateWith([A, B, C]), todoDeleted("3"));
    state = { ...state, items: [A] };
    state = reducer(state, todoRestored());

    expect(state.items).toEqual([A, C]);
  });

  it("only remembers the most recent delete", () => {
    let state = reducer(stateWith([A, B, C]), todoDeleted("1"));
    state = reducer(state, todoDeleted("3"));

    expect(state.lastDeleted.item).toEqual(C);
  });

  it("does nothing when there is nothing to restore", () => {
    const state = stateWith([A]);
    expect(reducer(state, todoRestored()).items).toEqual([A]);
  });

  it("does not add a duplicate if the item is already back", () => {
    let state = reducer(stateWith([A, B]), todoDeleted("2"));
    state = { ...state, items: [A, B] };
    state = reducer(state, todoRestored());

    expect(state.items).toEqual([A, B]);
  });

  it("keeps the undo when the deleted id does not exist", () => {
    let state = reducer(stateWith([A, B]), todoDeleted("2"));
    state = reducer(state, todoDeleted("999"));

    expect(state.lastDeleted.item).toEqual(B);
  });

  it("forgets the deleted item when dismissed", () => {
    let state = reducer(stateWith([A, B]), todoDeleted("2"));
    state = reducer(state, undoDismissed());

    expect(state.lastDeleted).toBeNull();
    expect(state.items).toEqual([A]);
  });
});
