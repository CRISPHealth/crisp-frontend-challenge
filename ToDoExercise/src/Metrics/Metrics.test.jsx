import '@testing-library/jest-dom';
import { configureStore } from '@reduxjs/toolkit';
import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import tasksReducer from '../store/tasksSlice';
import Metrics from './Metrics';

function renderWithTasks(tasks) {
  const store = configureStore({
    reducer: {
      tasks: tasksReducer,
    },
    preloadedState: {
      tasks: {
        tasks,
        history: [],
      },
    },
  });

  return render(
    <Provider store={store}>
      <Metrics />
    </Provider>
  );
}

describe('Metrics', () => {
  test('renders zero counts and N/A when there are no tasks', () => {
    renderWithTasks([]);

    expect(screen.getByText('Tasks completed:').nextSibling).toHaveTextContent('0');
    expect(screen.getByText('Open tasks:').nextSibling).toHaveTextContent('0');
    expect(screen.getByText('Avg. duration for completed task:').nextSibling).toHaveTextContent(
      'N/A'
    );
  });

  test('calculates completed, open, and average duration correctly', () => {
    renderWithTasks([
      {
        id: '1',
        name: 'Task 1',
        completed: true,
        createdAt: 1000,
        completedAt: 3000,
      },
      {
        id: '2',
        name: 'Task 2',
        completed: true,
        createdAt: 1000,
        completedAt: 5000,
      },
      {
        id: '3',
        name: 'Task 3',
        completed: false,
        createdAt: 1000,
        completedAt: null,
      },
    ]);

    expect(screen.getByText('Tasks completed:').nextSibling).toHaveTextContent('2');
    expect(screen.getByText('Open tasks:').nextSibling).toHaveTextContent('1');
    expect(screen.getByText('Avg. duration for completed task:').nextSibling).toHaveTextContent(
      '3.00s'
    );
  });
});
