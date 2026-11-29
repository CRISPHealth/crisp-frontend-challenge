import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import reducer, {
  completedCleared,
  draftChanged,
  draftDueDateChanged,
  editCancelled,
  editDraftChanged,
  editDueDateChanged,
  editSaved,
  editStarted,
  filterChanged,
  selectDraft,
  selectDraftDueDate,
  selectEditDraft,
  selectEditDueDate,
  selectEditingId,
  selectFilter,
  selectLastDeleted,
  selectMetrics,
  selectTodos,
  selectVisibleTodos,
  todoAdded,
  todoDeleted,
  todoRestored,
  todoToggled,
  undoDismissed,
} from "./todosSlice";
import { todayString } from "./dueDate";

const MIN = 60 * 1000;

const stateWith = (items, overrides = {}) => ({
  items,
  draft: "",
  draftDueDate: "",
  filter: "all",
  editingId: null,
  editDraft: "",
  editDueDate: "",
  lastDeleted: null,
  ...overrides,
});

const item = (id, overrides = {}) => ({
  id,
  text: `Item ${id}`,
  done: false,
  createdAt: 0,
  completedAt: null,
  dueDate: null,
  ...overrides,
});

describe("initial state", () => {
  const initial = reducer(undefined, { type: "@@INIT" });
  const byId = (id) => initial.items.find((t) => t.id === id);
  const today = todayString();

  it("starts with sample items that have unique ids", () => {
    expect(initial.items).toHaveLength(5);
    expect(new Set(initial.items.map((t) => t.id)).size).toBe(5);
  });

  it("starts with no draft, no edit in progress and nothing to undo", () => {
    expect(initial).toMatchObject({
      draft: "",
      draftDueDate: "",
      filter: "all",
      editingId: null,
      editDraft: "",
      editDueDate: "",
      lastDeleted: null,
    });
  });

  it("includes an open item that is already overdue", () => {
    expect(byId("1").done).toBe(false);
    expect(byId("1").dueDate < today).toBe(true);
  });

  it("includes an open item that is due in the future", () => {
    expect(byId("2").done).toBe(false);
    expect(byId("2").dueDate > today).toBe(true);
  });

  it("includes a completed item with a past due date", () => {
    expect(byId("3").done).toBe(true);
    expect(byId("3").dueDate < today).toBe(true);
  });

  it("includes an item with no due date", () => {
    expect(byId("4").dueDate).toBeNull();
  });

  it("gives completed items a completion time after their creation time", () => {
    initial.items
      .filter((t) => t.done)
      .forEach((t) => {
        expect(t.completedAt).toBeGreaterThan(t.createdAt);
      });
  });

  it("gives open items no completion time", () => {
    initial.items
      .filter((t) => !t.done)
      .forEach((t) => {
        expect(t.completedAt).toBeNull();
      });
  });

  it("produces the expected metrics for the sample data", () => {
    expect(selectMetrics({ todos: initial })).toEqual({
      completed: 2,
      open: 3,
      averageDurationMs: 37.5 * MIN,
    });
  });
});

describe("drafts", () => {
  it("stores the text being typed", () => {
    expect(reducer(stateWith([]), draftChanged("Walk the dog")).draft).toBe("Walk the dog");
  });

  it("stores the due date being chosen", () => {
    expect(reducer(stateWith([]), draftDueDateChanged("2030-01-15")).draftDueDate).toBe(
      "2030-01-15"
    );
  });
});

describe("adding items", () => {
  it("puts the new item first and keeps the others in order", () => {
    const A = item("1");
    const B = item("2");
    const next = reducer(stateWith([A, B]), todoAdded("Walk the dog"));

    expect(next.items).toHaveLength(3);
    expect(next.items[0].text).toBe("Walk the dog");
    expect(next.items.slice(1)).toEqual([A, B]);
  });

  it("adds the item as open with no completion time", () => {
    const next = reducer(stateWith([]), todoAdded("Walk the dog"));
    expect(next.items[0]).toMatchObject({ done: false, completedAt: null });
  });

  it("gives every new item its own id", () => {
    let state = reducer(stateWith([]), todoAdded("One"));
    state = reducer(state, todoAdded("Two"));

    const [second, first] = state.items;
    expect(typeof first.id).toBe("string");
    expect(first.id).not.toBe("");
    expect(first.id).not.toBe(second.id);
  });

  it("stores the text exactly as given", () => {
    const next = reducer(stateWith([]), todoAdded("  keep my spaces  "));
    expect(next.items[0].text).toBe("  keep my spaces  ");
  });

  it("clears the draft text", () => {
    const next = reducer(stateWith([], { draft: "Walk the dog" }), todoAdded("Walk the dog"));
    expect(next.draft).toBe("");
  });

  it("does not change the previous state", () => {
    const state = stateWith([item("1")], { draft: "x" });
    const snapshot = structuredClone(state);

    reducer(state, todoAdded("Walk the dog"));

    expect(state).toEqual(snapshot);
  });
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
    const state = stateWith([item("1", { createdAt: 400_000 })]);
    const next = reducer(state, todoToggled("1"));

    expect(next.items[0].done).toBe(true);
    expect(next.items[0].completedAt).toBe(1_000_000);
  });

  it("clears completedAt when an item is reopened", () => {
    const state = stateWith([item("1", { done: true, completedAt: 500_000 })]);
    const next = reducer(state, todoToggled("1"));

    expect(next.items[0].done).toBe(false);
    expect(next.items[0].completedAt).toBeNull();
  });

  it("stamps a new completedAt each time an item is completed again", () => {
    const state = stateWith([item("1", { done: true, completedAt: 500_000 })]);

    const reopened = reducer(state, todoToggled("1"));
    expect(reopened.items[0].completedAt).toBeNull();

    vi.setSystemTime(new Date(2_000_000));
    const completedAgain = reducer(reopened, todoToggled("1"));

    expect(completedAgain.items[0].done).toBe(true);
    expect(completedAgain.items[0].completedAt).toBe(2_000_000);
  });

  it("does not change createdAt when an item is toggled", () => {
    const state = stateWith([item("1", { createdAt: 400_000 })]);
    const next = reducer(reducer(state, todoToggled("1")), todoToggled("1"));

    expect(next.items[0].createdAt).toBe(400_000);
  });
});

describe("toggling items", () => {
  it("flips done on the chosen item only", () => {
    const state = stateWith([item("1"), item("2"), item("3", { done: true })]);
    const next = reducer(state, todoToggled("2"));

    expect(next.items.map((t) => t.done)).toEqual([false, true, true]);
  });

  it("ignores an id that is not on the list", () => {
    const state = stateWith([item("1")]);
    expect(reducer(state, todoToggled("999")).items).toEqual(state.items);
  });
});

describe("deleting items", () => {
  it("removes only the chosen item", () => {
    const next = reducer(stateWith([item("1"), item("2"), item("3")]), todoDeleted("2"));
    expect(next.items.map((t) => t.id)).toEqual(["1", "3"]);
  });

  it("ignores an id that is not on the list", () => {
    const state = stateWith([item("1")]);
    const next = reducer(state, todoDeleted("999"));

    expect(next.items).toEqual(state.items);
    expect(next.lastDeleted).toBeNull();
  });

  it("ends the edit when the item being edited is deleted", () => {
    const state = stateWith([item("1"), item("2")], {
      editingId: "2",
      editDraft: "typing",
      editDueDate: "2030-01-01",
    });
    const next = reducer(state, todoDeleted("2"));

    expect(next).toMatchObject({ editingId: null, editDraft: "", editDueDate: "" });
  });

  it("keeps the edit going when a different item is deleted", () => {
    const state = stateWith([item("1"), item("2")], {
      editingId: "2",
      editDraft: "typing",
      editDueDate: "2030-01-01",
    });
    const next = reducer(state, todoDeleted("1"));

    expect(next).toMatchObject({
      editingId: "2",
      editDraft: "typing",
      editDueDate: "2030-01-01",
    });
  });
});

describe("clearing completed items", () => {
  it("removes every completed item and keeps the open ones in order", () => {
    const state = stateWith([
      item("1"),
      item("2", { done: true }),
      item("3"),
      item("4", { done: true }),
    ]);
    const next = reducer(state, completedCleared());

    expect(next.items.map((t) => t.id)).toEqual(["1", "3"]);
  });

  it("does nothing when no items are completed", () => {
    const state = stateWith([item("1"), item("2")]);
    expect(reducer(state, completedCleared()).items).toEqual(state.items);
  });

  it("ends the edit when the item being edited was completed", () => {
    const state = stateWith([item("1", { done: true })], {
      editingId: "1",
      editDraft: "typing",
      editDueDate: "2030-01-01",
    });
    const next = reducer(state, completedCleared());

    expect(next).toMatchObject({ editingId: null, editDraft: "", editDueDate: "" });
  });

  it("keeps the edit going when the item being edited is still open", () => {
    const state = stateWith([item("1"), item("2", { done: true })], {
      editingId: "1",
      editDraft: "typing",
    });
    const next = reducer(state, completedCleared());

    expect(next.editingId).toBe("1");
    expect(next.editDraft).toBe("typing");
  });

  it("does not touch the undo for a deleted item", () => {
    const deleted = item("9");
    const state = stateWith([item("1", { done: true })], {
      lastDeleted: { item: deleted, index: 0 },
    });
    const next = reducer(state, completedCleared());

    expect(next.lastDeleted).toEqual({ item: deleted, index: 0 });
  });
});

describe("renaming items", () => {
  const editing = (overrides = {}) =>
    stateWith([item("1", { text: "Old name", dueDate: "2030-01-15" }), item("2")], {
      editingId: "1",
      editDraft: "Old name",
      editDueDate: "2030-01-15",
      ...overrides,
    });

  it("starts editing with the item's name and due date", () => {
    const next = reducer(
      stateWith([item("1", { text: "Old name", dueDate: "2030-01-15" })]),
      editStarted("1")
    );

    expect(next).toMatchObject({
      editingId: "1",
      editDraft: "Old name",
      editDueDate: "2030-01-15",
    });
  });

  it("starts with an empty date field for an item without a due date", () => {
    const next = reducer(stateWith([item("1")]), editStarted("1"));
    expect(next.editDueDate).toBe("");
  });

  it("ignores an id that is not on the list", () => {
    const state = stateWith([item("1")]);
    const next = reducer(state, editStarted("999"));

    expect(next.editingId).toBeNull();
    expect(next.editDraft).toBe("");
  });

  it("switches to another item when editing starts on it", () => {
    const next = reducer(editing(), editStarted("2"));

    expect(next).toMatchObject({
      editingId: "2",
      editDraft: "Item 2",
      editDueDate: "",
    });
  });

  it("stores what is typed in the name and date fields", () => {
    let state = reducer(editing(), editDraftChanged("New name"));
    state = reducer(state, editDueDateChanged("2031-02-20"));

    expect(state.editDraft).toBe("New name");
    expect(state.editDueDate).toBe("2031-02-20");
  });

  it("saves the trimmed name and the date, then stops editing", () => {
    let state = reducer(editing(), editDraftChanged("   New name   "));
    state = reducer(state, editDueDateChanged("2031-02-20"));
    state = reducer(state, editSaved());

    expect(state.items[0]).toMatchObject({ text: "New name", dueDate: "2031-02-20" });
    expect(state).toMatchObject({ editingId: null, editDraft: "", editDueDate: "" });
  });

  it("leaves the other items alone", () => {
    const state = reducer(reducer(editing(), editDraftChanged("New name")), editSaved());
    expect(state.items[1]).toEqual(item("2"));
  });

  it("keeps the done state and timestamps when renaming", () => {
    const state = stateWith(
      [item("1", { done: true, createdAt: 100, completedAt: 900, text: "Old" })],
      { editingId: "1", editDraft: "New", editDueDate: "" }
    );
    const next = reducer(state, editSaved());

    expect(next.items[0]).toMatchObject({
      text: "New",
      done: true,
      createdAt: 100,
      completedAt: 900,
    });
  });

  it.each(["", "   "])("does not save a blank name (%j) and keeps editing", (blank) => {
    const state = editing({ editDraft: blank });
    const next = reducer(state, editSaved());

    expect(next).toEqual(state);
    expect(next.items[0].text).toBe("Old name");
  });

  it("discards the changes when editing is cancelled", () => {
    const state = editing({ editDraft: "Changed", editDueDate: "2040-05-05" });
    const next = reducer(state, editCancelled());

    expect(next).toMatchObject({ editingId: null, editDraft: "", editDueDate: "" });
    expect(next.items[0]).toMatchObject({ text: "Old name", dueDate: "2030-01-15" });
  });

  it("does nothing when saving with no edit in progress", () => {
    const state = stateWith([item("1")]);
    expect(reducer(state, editSaved()).items).toEqual(state.items);
  });

  it("ends the edit without changing items when the edited item no longer exists", () => {
    const state = stateWith([item("2")], {
      editingId: "gone",
      editDraft: "New name",
      editDueDate: "",
    });
    const next = reducer(state, editSaved());

    expect(next.items).toEqual(state.items);
    expect(next).toMatchObject({ editingId: null, editDraft: "", editDueDate: "" });
  });
});

describe("filter", () => {
  it.each(["all", "active", "done"])("sets the filter to %s", (filter) => {
    expect(reducer(stateWith([]), filterChanged(filter)).filter).toBe(filter);
  });
});

describe("selectMetrics", () => {
  const select = (items) => selectMetrics({ todos: stateWith(items) });

  it("counts completed and open items and averages their durations", () => {
    const result = select([
      item("1", { done: true, completedAt: 10 * MIN }),
      item("2", { done: true, completedAt: 30 * MIN }),
      item("3"),
    ]);

    expect(result).toEqual({ completed: 2, open: 1, averageDurationMs: 20 * MIN });
  });

  it("returns a null average when nothing is completed", () => {
    expect(select([item("1")]).averageDurationMs).toBeNull();
  });

  it("returns zeros and a null average for an empty list", () => {
    expect(select([])).toEqual({ completed: 0, open: 0, averageDurationMs: null });
  });

  it("leaves items without timestamps out of the average", () => {
    const result = select([
      item("1", { done: true, completedAt: 10 * MIN }),
      { id: "2", text: "B", done: true },
    ]);

    expect(result.completed).toBe(2);
    expect(result.averageDurationMs).toBe(10 * MIN);
  });

  it("does not count open items in the average", () => {
    const result = select([
      item("1", { done: true, completedAt: 10 * MIN }),
      item("2", { createdAt: 0, completedAt: 999 * MIN }),
    ]);

    expect(result.averageDurationMs).toBe(10 * MIN);
  });

  it("returns the same result object while the items are unchanged", () => {
    const state = { todos: stateWith([item("1", { done: true, completedAt: MIN })]) };
    expect(selectMetrics(state)).toBe(selectMetrics(state));
  });
});

describe("selectors", () => {
  const items = [item("1"), item("2", { done: true }), item("3")];
  const root = (overrides) => ({ todos: stateWith(items, overrides) });

  it("read their values from the todos state", () => {
    const lastDeleted = { item: item("9"), index: 2 };
    const state = root({
      draft: "typing",
      draftDueDate: "2030-01-15",
      filter: "done",
      editingId: "1",
      editDraft: "new name",
      editDueDate: "2031-02-20",
      lastDeleted,
    });

    expect(selectTodos(state)).toBe(items);
    expect(selectDraft(state)).toBe("typing");
    expect(selectDraftDueDate(state)).toBe("2030-01-15");
    expect(selectFilter(state)).toBe("done");
    expect(selectEditingId(state)).toBe("1");
    expect(selectEditDraft(state)).toBe("new name");
    expect(selectEditDueDate(state)).toBe("2031-02-20");
    expect(selectLastDeleted(state)).toBe(lastDeleted);
  });

  describe("selectVisibleTodos", () => {
    it("returns every item for the all filter", () => {
      expect(selectVisibleTodos(root({ filter: "all" })).map((t) => t.id)).toEqual([
        "1",
        "2",
        "3",
      ]);
    });

    it("returns only open items for the active filter", () => {
      expect(selectVisibleTodos(root({ filter: "active" })).map((t) => t.id)).toEqual([
        "1",
        "3",
      ]);
    });

    it("returns only completed items for the done filter", () => {
      expect(selectVisibleTodos(root({ filter: "done" })).map((t) => t.id)).toEqual(["2"]);
    });

    it("returns an empty list when nothing matches", () => {
      const state = { todos: stateWith([item("1")], { filter: "done" }) };
      expect(selectVisibleTodos(state)).toEqual([]);
    });

    it("returns the same array while the items and filter are unchanged", () => {
      const state = root({ filter: "active" });
      expect(selectVisibleTodos(state)).toBe(selectVisibleTodos(state));
    });

    it("returns a new array when the filter changes", () => {
      const all = selectVisibleTodos(root({ filter: "all" }));
      const done = selectVisibleTodos(root({ filter: "done" }));
      expect(done).not.toBe(all);
    });
  });
});

describe("undo delete", () => {
  const A = item("1", { text: "A" });
  const B = item("2", { text: "B", done: true, completedAt: 5, dueDate: "2030-01-01" });
  const C = item("3", { text: "C" });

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

  it("restores the first and last items to their places", () => {
    const first = reducer(reducer(stateWith([A, B, C]), todoDeleted("1")), todoRestored());
    const last = reducer(reducer(stateWith([A, B, C]), todoDeleted("3")), todoRestored());

    expect(first.items).toEqual([A, B, C]);
    expect(last.items).toEqual([A, B, C]);
  });

  it("restores an item into an otherwise empty list", () => {
    const state = reducer(reducer(stateWith([A]), todoDeleted("1")), todoRestored());
    expect(state.items).toEqual([A]);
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
    expect(state.lastDeleted).toBeNull();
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
    let state = stateWith([item("1", { dueDate: "2030-01-15" })]);

    state = reducer(state, editStarted("1"));
    expect(state.editDueDate).toBe("2030-01-15");

    state = reducer(state, editDueDateChanged("2031-02-20"));
    state = reducer(state, editSaved());

    expect(state.items[0].dueDate).toBe("2031-02-20");
    expect(state.editDueDate).toBe("");
  });

  it("removes the due date when the edit field is cleared", () => {
    let state = stateWith([item("1", { dueDate: "2030-01-15" })]);

    state = reducer(state, editStarted("1"));
    state = reducer(state, editDueDateChanged(""));
    state = reducer(state, editSaved());

    expect(state.items[0].dueDate).toBeNull();
  });
});
