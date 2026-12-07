import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { makeStore } from '../store/store';
import { initialState, type TodosState } from '../store/todosSlice';
import type { Todo } from '../types/todo';

// Builds a store with the given todos (and no history) and renders the component inside it
export function renderWithStore(ui: ReactElement, todos: Todo[] = []) {
  const store = makeStore(makeState(todos));
  return {
    store,
    user: userEvent.setup(),
    ...render(
      <Provider store={store}>
        <MemoryRouter>{ui}</MemoryRouter>
      </Provider>,
    ),
  };
}

let count = 0;
export function makeTodo(overrides: Partial<Todo> = {}): Todo {
  count++;
  return {
    id: `t${count}`,
    title: `Task ${count}`,
    category: 'Work',
    dueDate: '',
    completed: false,
    createdAt: 0,
    completedAt: null,
    ...overrides,
  };
}

export const makeState = (items: Todo[]): TodosState => ({ ...initialState, items });
