import tasksReducer, {
  addCategory,
  addTask,
  changeTaskCategory,
  deleteTask,
  editTaskName,
  redo,
  toggleComplete,
  undo,
} from './tasksSlice';

describe('tasksSlice', () => {
  let idCounter = 0;

  beforeAll(() => {
    Object.defineProperty(globalThis, 'crypto', {
      value: {
        randomUUID: () => `slice-test-id-${++idCounter}`,
      },
      configurable: true,
    });
  });

  test('returns initial state', () => {
    expect(tasksReducer(undefined, { type: 'unknown' })).toEqual({
      tasks: [],
      categories: ['No Category'],
      history: [],
      redoHistory: [],
    });
  });

  test('addTask trims name, sets timestamps, and records history', () => {
    const state = tasksReducer(undefined, addTask('  Learn Redux  '));

    expect(state.tasks).toHaveLength(1);
    expect(state.tasks[0]).toMatchObject({
      name: 'Learn Redux',
      completed: false,
      completedAt: null,
    });
    expect(typeof state.tasks[0].createdAt).toBe('number');
    expect(state.history).toHaveLength(1);
    expect(state.history[0].type).toBe('add');
  });

  test('addTask ignores blank/whitespace-only names', () => {
    const state = tasksReducer(undefined, addTask('   '));
    expect(state.tasks).toHaveLength(0);
    expect(state.history).toHaveLength(0);
  });

  test('toggleComplete sets completedAt when completed and clears it when undone', () => {
    let state = tasksReducer(undefined, addTask('Task 1'));
    const taskId = state.tasks[0].id;

    state = tasksReducer(state, toggleComplete(taskId));
    expect(state.tasks[0].completed).toBe(true);
    expect(typeof state.tasks[0].completedAt).toBe('number');

    state = tasksReducer(state, toggleComplete(taskId));
    expect(state.tasks[0].completed).toBe(false);
    expect(state.tasks[0].completedAt).toBeNull();
  });

  test('editTaskName updates name and ignores blank names', () => {
    let state = tasksReducer(undefined, addTask('Original'));
    const taskId = state.tasks[0].id;

    state = tasksReducer(state, editTaskName({ id: taskId, name: '   ' }));
    expect(state.tasks[0].name).toBe('Original');

    state = tasksReducer(state, editTaskName({ id: taskId, name: '  Updated  ' }));
    expect(state.tasks[0].name).toBe('Updated');
  });

  test('deleteTask removes task and undo restores it at original index', () => {
    let state = tasksReducer(undefined, addTask('First'));
    state = tasksReducer(state, addTask('Second'));
    const firstId = state.tasks[0].id;

    state = tasksReducer(state, deleteTask(firstId));
    expect(state.tasks.map((t) => t.name)).toEqual(['Second']);

    state = tasksReducer(state, undo());
    expect(state.tasks.map((t) => t.name)).toEqual(['First', 'Second']);
  });

  test('undo on empty history is a no-op', () => {
    const initial = { tasks: [], history: [], redoHistory: [] };
    expect(tasksReducer(initial, undo())).toEqual(initial);
  });

  test('redo re-applies undone add and delete actions', () => {
    let state = tasksReducer(undefined, addTask('Task 1'));
    state = tasksReducer(state, undo());
    expect(state.tasks).toHaveLength(0);

    state = tasksReducer(state, redo());
    expect(state.tasks.map((t) => t.name)).toEqual(['Task 1']);

    const id = state.tasks[0].id;
    state = tasksReducer(state, deleteTask(id));
    state = tasksReducer(state, undo());
    expect(state.tasks).toHaveLength(1);

    state = tasksReducer(state, redo());
    expect(state.tasks).toHaveLength(0);
  });

  test('addCategory adds unique non-empty categories and changeTaskCategory updates task', () => {
    let state = tasksReducer(undefined, addCategory('Work'));
    state = tasksReducer(state, addCategory('Work'));
    state = tasksReducer(state, addCategory('   '));
    expect(state.categories).toEqual(['No Category', 'Work']);

    state = tasksReducer(state, addTask('Finish report'));
    expect(state.tasks[0].category).toBe('No Category');

    state = tasksReducer(
      state,
      changeTaskCategory({ id: state.tasks[0].id, category: 'Work' })
    );
    expect(state.tasks[0].category).toBe('Work');
  });
});
