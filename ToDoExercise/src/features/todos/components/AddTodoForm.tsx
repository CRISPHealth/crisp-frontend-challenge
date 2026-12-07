import { useState, type FormEvent } from 'react';
import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { useAppDispatch } from '../../../store/store';
import { addTodo } from '../../../store/todosSlice';
import { CATEGORIES } from '../../../types/todo';

export default function AddTodoForm() {
  const dispatch = useAppDispatch();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [dueDate, setDueDate] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    dispatch(addTodo(title.trim(), category, dueDate));
    setTitle('');
    setDueDate('');
  }

  return (
    <Stack component="form" onSubmit={handleSubmit} direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
      <TextField label="New task" value={title} onChange={(e) => setTitle(e.target.value)} size="small" fullWidth />
      <TextField
        select
        label="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        size="small"
        sx={{ minWidth: 130 }}
      >
        {CATEGORIES.map((c) => (
          <MenuItem key={c} value={c}>
            {c}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        label="Due date"
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        size="small"
        slotProps={{ inputLabel: { shrink: true } }}
        sx={{ minWidth: 160 }}
      />
      <Button type="submit" variant="contained" disabled={!title.trim()}>
        Add
      </Button>
    </Stack>
  );
}
