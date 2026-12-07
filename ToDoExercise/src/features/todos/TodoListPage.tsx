import { Paper, Stack, Typography } from '@mui/material';
import { useAppSelector } from '../../store/store';
import { selectVisibleTodos } from '../../store/selectors';
import AddTodoForm from './components/AddTodoForm';
import CategoryFilter from './components/CategoryFilter';
import UndoRedoButtons from './components/UndoRedoButtons';
import TodoItem from './components/TodoItem';

export default function TodoListPage() {
  const todos = useAppSelector(selectVisibleTodos);

  return (
    <Stack spacing={2}>
      <Paper sx={{ p: 2 }}>
        <AddTodoForm />
      </Paper>
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <CategoryFilter />
        <UndoRedoButtons />
      </Stack>
      <Paper>
        {todos.length === 0 ? (
          <Typography sx={{ p: 3, textAlign: 'center' }} color="text.secondary">
            No tasks yet. Add one above.
          </Typography>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        )}
      </Paper>
      <Typography variant="caption" color="text.secondary">
        Tip: double-click a task to edit it.
      </Typography>
    </Stack>
  );
}
