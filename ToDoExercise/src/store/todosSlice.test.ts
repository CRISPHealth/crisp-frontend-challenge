import { makeStore } from './store';
import { addTodo, deleteTodo, editTodo, redo, toggleTodo, undo, setFilter, initialState } from './todosSlice';
import { makeState, makeTodo } from '../test/utils';

const titles = (store: ReturnType<typeof makeStore>) => store.getState().todos.items.map((t) => t.title);

describe('todosSlice', () => {
  it('starts with at least two tasks in every category', () => {
    for (const category of ['Work', 'Personal', 'Shopping', 'Health', 'Other']) {
      const count = initialState.items.filter((t) => t.category === category).length;
      expect(count).toBeGreaterThanOrEqual(2);
    }
  });

  it('adds, edits and completes a task', () => {
    const store = makeStore(makeState([]));
    store.dispatch(addTodo('Write tests', 'Work', ''));
    const id = store.getState().todos.items[0]!.id;

    store.dispatch(editTodo({ id, title: 'Write more tests' }));
    store.dispatch(toggleTodo(id));
    const todo = store.getState().todos.items[0]!;
    expect(todo.title).toBe('Write more tests');
    expect(todo.completed).toBe(true);
    expect(todo.completedAt).not.toBeNull();

    store.dispatch(toggleTodo(id));
    expect(store.getState().todos.items[0]!.completedAt).toBeNull();
  });

  it('undoes and redoes an add', () => {
    const store = makeStore(makeState([]));
    store.dispatch(addTodo('A', 'Work', ''));
    store.dispatch(undo());
    expect(titles(store)).toEqual([]);
    store.dispatch(redo());
    expect(titles(store)).toEqual(['A']);
  });

  it('undoes and redoes a delete', () => {
    const todo = makeTodo({ title: 'Keep me' });
    const store = makeStore(makeState([todo]));
    store.dispatch(deleteTodo(todo.id));
    expect(titles(store)).toEqual([]);
    store.dispatch(undo());
    expect(store.getState().todos.items).toEqual([todo]);
    store.dispatch(redo());
    expect(titles(store)).toEqual([]);
  });

  it('clears redo history when a new task is added', () => {
    const store = makeStore(makeState([]));
    store.dispatch(addTodo('A', 'Work', ''));
    store.dispatch(undo());
    expect(store.getState().todos.redoStack).toHaveLength(1);
    store.dispatch(addTodo('B', 'Work', ''));
    expect(store.getState().todos.redoStack).toHaveLength(0);
  });

  it('does nothing when undo or redo has no history', () => {
    const store = makeStore(makeState([]));
    store.dispatch(undo());
    store.dispatch(redo());
    expect(titles(store)).toEqual([]);
  });

  it('sets the category filter', () => {
    const store = makeStore(makeState([]));
    store.dispatch(setFilter('Health'));
    expect(store.getState().todos.filter).toBe('Health');
  });
});
