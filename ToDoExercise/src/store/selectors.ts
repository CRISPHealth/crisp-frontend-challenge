import type { RootState } from './store';

// Todos after applying the category filter
export function selectVisibleTodos(state: RootState) {
  const { items, filter } = state.todos;
  return filter === 'All' ? items : items.filter((t) => t.category === filter);
}

export function selectMetrics(state: RootState) {
  const items = state.todos.items;
  const done = items.filter((t) => t.completed && t.completedAt !== null);
  const totalTime = done.reduce((sum, t) => sum + (t.completedAt! - t.createdAt), 0);
  return {
    completed: items.filter((t) => t.completed).length,
    open: items.filter((t) => !t.completed).length,
    avgDuration: done.length > 0 ? totalTime / done.length : null,
  };
}
