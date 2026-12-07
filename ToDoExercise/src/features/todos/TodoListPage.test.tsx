import { screen, within } from '@testing-library/react';
import { makeTodo, renderWithStore } from '../../test/utils';
import TodoListPage from './TodoListPage';

const items = () => screen.queryAllByTestId('todo-item');

describe('TodoListPage', () => {
  it('adds a task', async () => {
    const { user } = renderWithStore(<TodoListPage />);
    expect(screen.getByText(/no tasks yet/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText('New task'), 'Buy milk');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(screen.getByText('Buy milk')).toBeInTheDocument();
    expect(screen.getByLabelText('New task')).toHaveValue('');
    expect(within(items()[0]!).getByText('Work')).toBeInTheDocument();
  });

  it('deletes a task, then undoes and redoes the delete', async () => {
    const { user } = renderWithStore(<TodoListPage />, [makeTodo({ title: 'Delete me' })]);

    await user.click(screen.getByRole('button', { name: 'Delete "Delete me"' }));
    expect(items()).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(screen.getByText('Delete me')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Redo' }));
    expect(items()).toHaveLength(0);
  });

  it('edits a task with the edit button', async () => {
    const { user } = renderWithStore(<TodoListPage />, [makeTodo({ title: 'Old' })]);

    await user.click(screen.getByRole('button', { name: 'Edit "Old"' }));
    const input = screen.getByLabelText('Edit task title');
    await user.clear(input);
    await user.type(input, 'New{Enter}');
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('edits on double click and cancels with Escape', async () => {
    const { user } = renderWithStore(<TodoListPage />, [makeTodo({ title: 'Dbl' })]);

    await user.dblClick(screen.getByText('Dbl'));
    await user.type(screen.getByLabelText('Edit task title'), 'xyz{Escape}');
    expect(screen.queryByLabelText('Edit task title')).not.toBeInTheDocument();
    expect(screen.getByText('Dbl')).toBeInTheDocument();
  });

  it('marks a task as done', async () => {
    const { user } = renderWithStore(<TodoListPage />, [makeTodo({ title: 'Finish' })]);

    await user.click(screen.getByRole('checkbox', { name: /finish/i }));
    expect(items()[0]).toHaveClass('todo-item--done');
  });

  it('highlights overdue tasks that are not done', () => {
    renderWithStore(<TodoListPage />, [
      makeTodo({ title: 'Late', dueDate: '2000-01-01' }),
      makeTodo({ title: 'Late but done', dueDate: '2000-01-01', completed: true }),
    ]);
    expect(items()[0]).toHaveClass('todo-item--overdue');
    expect(items()[1]).not.toHaveClass('todo-item--overdue');
  });

  it('filters by category', async () => {
    const { user } = renderWithStore(<TodoListPage />, [
      makeTodo({ title: 'Job', category: 'Work' }),
      makeTodo({ title: 'Gym', category: 'Health' }),
    ]);
    await user.click(screen.getByLabelText('Filter by category'));
    await user.click(screen.getByRole('option', { name: 'Health' }));
    expect(screen.getByText('Gym')).toBeInTheDocument();
    expect(screen.queryByText('Job')).not.toBeInTheDocument();
  });

  it('disables undo and redo when there is no history', () => {
    renderWithStore(<TodoListPage />);
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Redo' })).toBeDisabled();
  });
});
