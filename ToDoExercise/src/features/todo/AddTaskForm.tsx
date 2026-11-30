import { useState, type FormEvent } from 'react'
import { Button, Stack, TextField } from '@mui/material'
import { useAppDispatch } from '../../store/hooks'
import { addTask } from '../../store/tasksSlice'

function AddTaskForm() {
  const dispatch = useAppDispatch()
  const [title, setTitle] = useState('')
  const canAdd = title.trim() !== ''

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault() // stop the browser from reloading the page
    if (!canAdd) return
    dispatch(addTask(title))
    setTitle('')
  }

  return (
    <Stack component="form" direction="row" spacing={1} onSubmit={handleSubmit}>
      <TextField
        id="new-task"
        label="New task"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        size="small"
        fullWidth
      />
      <Button type="submit" variant="contained" disabled={!canAdd}>
        Add
      </Button>
    </Stack>
  )
}

export default AddTaskForm
