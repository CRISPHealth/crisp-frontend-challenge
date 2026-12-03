import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import Task from './Task';

describe('Task', () => {
  const defaultProps = {
    id: 'task-1',
    name: 'Buy groceries',
    completed: false,
    createdAt: 1000,
    onToggleComplete: jest.fn(),
    onEditTaskName: jest.fn(),
    onDeleteTask: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders task name and action buttons', () => {
    render(<Task {...defaultProps} />);

    expect(screen.getByText('Buy groceries')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Complete' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  test('truncates task name longer than 70 characters', () => {
    const longName = 'a'.repeat(80);
    render(<Task {...defaultProps} name={longName} />);

    expect(screen.getByText(`${'a'.repeat(70)}...`)).toBeInTheDocument();
  });

  test('applies completed class and shows Undo button when completed', () => {
    render(<Task {...defaultProps} completed={true} />);

    expect(screen.getByText('Buy groceries')).toHaveClass('task-name--completed');
    expect(screen.getByRole('button', { name: 'Undo' })).toBeInTheDocument();
  });

  test('calls onToggleComplete with id when Complete/Undo is clicked', () => {
    render(<Task {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Complete' }));
    expect(defaultProps.onToggleComplete).toHaveBeenCalledWith('task-1');
  });

  test('calls onDeleteTask with id when Delete is clicked', () => {
    render(<Task {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(defaultProps.onDeleteTask).toHaveBeenCalledWith('task-1');
  });

  test('edits task name and saves on Save button click', () => {
    render(<Task {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '  Buy groceries  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(defaultProps.onEditTaskName).toHaveBeenCalledWith('task-1', 'Buy groceries');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  test('saves edited task name on Enter key', () => {
    render(<Task {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Buy groceries' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(defaultProps.onEditTaskName).toHaveBeenCalledWith('task-1', 'Buy groceries');
  });

  test('does not save when edited task name is blank', () => {
    render(<Task {...defaultProps} />);

    fireEvent.click(screen.getByRole('button', { name: 'Edit' }));
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(defaultProps.onEditTaskName).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });
});
