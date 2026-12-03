import '@testing-library/jest-dom';
import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import tasksReducer from './store/tasksSlice';
import App from './App';

function renderApp() {
  const store = configureStore({
    reducer: {
      tasks: tasksReducer,
    },
  });

  return render(
    <Provider store={store}>
      <App />
    </Provider>
  );
}

describe('App', () => {
  let idCounter = 0;

  beforeAll(() => {
    Object.defineProperty(globalThis, 'crypto', {
      value: {
        randomUUID: () => `app-test-id-${++idCounter}`,
      },
      configurable: true,
    });
  });

  beforeEach(() => {
    window.history.pushState({}, '', '/');
  });

  test('toggles between To Do List and Metrics views', async () => {
    renderApp();

    expect(screen.getByRole('heading', { name: 'To Do List' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Metrics' }));
    expect(screen.getByRole('heading', { name: 'Metrics' })).toBeInTheDocument();
    expect(await screen.findByText('Tasks completed:')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ToDo List' }));
    expect(screen.getByRole('heading', { name: 'To Do List' })).toBeInTheDocument();
  });

  test('preserves tasks when navigating between views', async () => {
    renderApp();

    fireEvent.change(await screen.findByPlaceholderText('New task'), {
      target: { value: 'Persistent task' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Persistent task')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Metrics' }));
    expect((await screen.findByText('Open tasks:')).nextSibling).toHaveTextContent('1');

    fireEvent.click(screen.getByRole('button', { name: 'ToDo List' }));
    expect(await screen.findByText('Persistent task')).toBeInTheDocument();
  });
});
