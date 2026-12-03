import '@testing-library/jest-dom';
import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import tasksReducer from '../store/tasksSlice';
import ToDoList from './ToDoList';

function renderWithStore() {
  const store = configureStore({
    reducer: {
      tasks: tasksReducer,
    },
  });

  return render(
    <Provider store={store}>
      <ToDoList />
    </Provider>
  );
}

describe('ToDoList', () => {
  let idCounter = 0;

  beforeAll(() => {
    Object.defineProperty(globalThis, 'crypto', {
      value: {
        randomUUID: () => `test-id-${++idCounter}`,
      },
      configurable: true,
    });
  });

  test('renders form with disabled Add and Undo buttons initially', () => {
    renderWithStore();

    expect(screen.getByPlaceholderText('New task')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
  });

  test('adds a task and clears the input', () => {
    renderWithStore();

    const input = screen.getByPlaceholderText('New task');
    fireEvent.change(input, { target: { value: 'Write tests' } });
    expect(screen.getByRole('button', { name: 'Add' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('Write tests')).toBeInTheDocument();
    expect(input).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeEnabled();
  });

  test('keeps Add disabled for whitespace-only input', () => {
    renderWithStore();

    fireEvent.change(screen.getByPlaceholderText('New task'), {
      target: { value: '   ' },
    });

    expect(screen.getByRole('button', { name: 'Add' })).toBeDisabled();
  });

  test('undoes adding a task', () => {
    renderWithStore();

    fireEvent.change(screen.getByPlaceholderText('New task'), {
      target: { value: 'Temporary task' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Temporary task')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.queryByText('Temporary task')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeEnabled();

    fireEvent.click(screen.getByRole('button', { name: 'Redo' }));
    expect(screen.getByText('Temporary task')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });

  test('deletes a task and restores it on Undo', () => {
    renderWithStore();

    fireEvent.change(screen.getByPlaceholderText('New task'), {
      target: { value: 'Task to delete' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(screen.queryByText('Task to delete')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Task to delete')).toBeInTheDocument();
  });

  test('orders incomplete tasks before completed tasks', () => {
    renderWithStore();

    const input = screen.getByPlaceholderText('New task');
    fireEvent.change(input, { target: { value: 'First task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    fireEvent.change(input, { target: { value: 'Second task' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));

    const completeButtons = screen.getAllByRole('button', { name: 'Complete' });
    fireEvent.click(completeButtons[0]);

    const taskNames = screen.getAllByText(/task$/).map((el) => el.textContent);
    expect(taskNames).toEqual(['Second task', 'First task']);
  });

  test('filters by category, dims other categories, and orders into 4 groups', () => {
    renderWithStore();

    fireEvent.change(screen.getByPlaceholderText('New category'), {
      target: { value: 'Work' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add Category' }));

    const taskInput = screen.getByPlaceholderText('New task');
    for (const name of ['Work Open', 'Work Done', 'Other Open', 'Other Done']) {
      fireEvent.change(taskInput, { target: { value: name } });
      fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    }

    const categorySelects = screen.getAllByRole('combobox', { name: 'Category' });
    fireEvent.change(categorySelects[0], { target: { value: 'Work' } });
    fireEvent.change(categorySelects[1], { target: { value: 'Work' } });

    const completeButtons = screen.getAllByRole('button', { name: 'Complete' });
    fireEvent.click(completeButtons[1]);
    fireEvent.click(completeButtons[3]);

    fireEvent.change(screen.getByLabelText('Filter by:'), {
      target: { value: 'Work' },
    });

    const orderedNames = screen
      .getAllByText(/^(Work|Other) (Open|Done)$/)
      .map((el) => el.textContent);
    expect(orderedNames).toEqual(['Work Open', 'Work Done', 'Other Open', 'Other Done']);

    expect(screen.getByText('Work Open').closest('.task-row')).not.toHaveClass('task-row--dimmed');
    expect(screen.getByText('Other Open').closest('.task-row')).toHaveClass('task-row--dimmed');
  });
});
