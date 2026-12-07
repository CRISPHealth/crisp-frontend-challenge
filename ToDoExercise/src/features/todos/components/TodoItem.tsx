import { useState } from 'react';
import { Box, Checkbox, Chip, IconButton, Stack, TextField, Typography } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Check';
import { useAppDispatch } from '../../../store/store';
import { deleteTodo, editTodo, toggleTodo } from '../../../store/todosSlice';
import type { Todo } from '../../../types/todo';
import { isOverdue } from '../../../utils/dates';

export default function TodoItem({ todo }: { todo: Todo }) {
  const dispatch = useAppDispatch();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(todo.title);
  const overdue = isOverdue(todo.dueDate, todo.completed);

  function startEditing() {
    setDraft(todo.title);
    setEditing(true);
  }

  function save() {
    if (draft.trim()) {
      dispatch(editTodo({ id: todo.id, title: draft.trim() }));
    }
    setEditing(false);
  }

  let className = 'todo-item';
  if (todo.completed) className += ' todo-item--done';
  if (overdue) className += ' todo-item--overdue';

  return (
    <Box component="li" className={className} data-testid="todo-item" sx={{ px: 1, py: 0.5, borderBottom: 1, borderColor: 'divider' }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Checkbox
          checked={todo.completed}
          onChange={() => dispatch(toggleTodo(todo.id))}
          slotProps={{ input: { 'aria-label': `Mark "${todo.title}" as done` } }}
        />
        <Box sx={{ flexGrow: 1 }}>
          {editing ? (
            <TextField
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') save();
                if (e.key === 'Escape') setEditing(false);
              }}
              size="small"
              fullWidth
              autoFocus
              slotProps={{ htmlInput: { 'aria-label': 'Edit task title' } }}
            />
          ) : (
            <Typography className="todo-item__title" onDoubleClick={startEditing}>
              {todo.title}
            </Typography>
          )}
          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
            <Chip label={todo.category} size="small" variant="outlined" />
            {todo.dueDate && (
              <Chip
                label={overdue ? `Overdue: ${todo.dueDate}` : `Due: ${todo.dueDate}`}
                size="small"
                color={overdue ? 'error' : 'default'}
              />
            )}
          </Stack>
        </Box>
        {editing ? (
          <IconButton aria-label="Save" onClick={save} color="primary">
            <SaveIcon />
          </IconButton>
        ) : (
          <IconButton aria-label={`Edit "${todo.title}"`} onClick={startEditing}>
            <EditIcon />
          </IconButton>
        )}
        <IconButton aria-label={`Delete "${todo.title}"`} onClick={() => dispatch(deleteTodo(todo.id))} color="error">
          <DeleteIcon />
        </IconButton>
      </Stack>
    </Box>
  );
}
