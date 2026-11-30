import { Paper, Stack, Typography } from '@mui/material'
import AddTaskForm from './AddTaskForm'
import TaskList from './TaskList'
import UndoRedoBar from './UndoRedoBar'

function TodoPage() {
  return (
    <Stack spacing={2}>
      <Typography variant="h5" component="h2">
        Tasks
      </Typography>
      <AddTaskForm />
      <UndoRedoBar />
      <Paper variant="outlined">
        <TaskList />
      </Paper>
    </Stack>
  )
}

export default TodoPage
