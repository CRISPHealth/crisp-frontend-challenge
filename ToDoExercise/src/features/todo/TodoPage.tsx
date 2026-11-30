import { Paper, Stack } from '@mui/material'
import AddTaskForm from './AddTaskForm'
import TaskList from './TaskList'
import UndoRedoBar from './UndoRedoBar'
import PageCard from '../../app/PageCard'

function TodoPage() {
  return (
    <PageCard title="Tasks">
      <Stack spacing={2}>
        <AddTaskForm />
        <UndoRedoBar />
        <Paper variant="outlined">
          <TaskList />
        </Paper>
      </Stack>
    </PageCard>
  )
}

export default TodoPage
