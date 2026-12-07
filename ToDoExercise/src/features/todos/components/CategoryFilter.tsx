import { MenuItem, TextField } from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../../store/store';
import { setFilter } from '../../../store/todosSlice';
import { CATEGORIES } from '../../../types/todo';

export default function CategoryFilter() {
  const dispatch = useAppDispatch();
  const filter = useAppSelector((state) => state.todos.filter);

  return (
    <TextField
      select
      size="small"
      label="Filter by category"
      value={filter}
      onChange={(e) => dispatch(setFilter(e.target.value))}
      sx={{ minWidth: 200 }}
    >
      <MenuItem value="All">All</MenuItem>
      {CATEGORIES.map((c) => (
        <MenuItem key={c} value={c}>
          {c}
        </MenuItem>
      ))}
    </TextField>
  );
}
