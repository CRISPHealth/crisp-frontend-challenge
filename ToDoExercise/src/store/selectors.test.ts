import { makeStore } from './store';
import { selectMetrics, selectVisibleTodos } from './selectors';
import { setFilter } from './todosSlice';
import { makeTodo, makeState } from '../test/utils';

const HOUR = 3_600_000;

describe('selectors', () => {
  it('computes metrics', () => {
    const store = makeStore(
      makeState([
        makeTodo({ completed: true, createdAt: 0, completedAt: 2 * HOUR }),
        makeTodo({ completed: true, createdAt: 0, completedAt: 4 * HOUR }),
        makeTodo(),
      ]),
    );
    expect(selectMetrics(store.getState())).toEqual({ completed: 2, open: 1, avgDuration: 3 * HOUR });
  });

  it('has no average when nothing is completed', () => {
    const store = makeStore(makeState([makeTodo()]));
    expect(selectMetrics(store.getState()).avgDuration).toBeNull();
  });

  it('filters by category', () => {
    const work = makeTodo({ category: 'Work' });
    const personal = makeTodo({ category: 'Personal' });
    const store = makeStore(makeState([work, personal]));
    expect(selectVisibleTodos(store.getState())).toHaveLength(2);

    store.dispatch(setFilter('Personal'));
    expect(selectVisibleTodos(store.getState())).toEqual([personal]);
  });
});
