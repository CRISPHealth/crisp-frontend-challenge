import { List, Typography } from '@mui/material'
import { useAppSelector } from '../../store/hooks'
import { selectDisplayTasks } from '../../store/selectors'
import TaskItem from './TaskItem'

function TaskList() {
  const tasks = useAppSelector(selectDisplayTasks)

  if (tasks.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ p: 2 }}>
        No tasks yet. Add one above.
      </Typography>
    )
  }

  return (
    <List disablePadding>
      {tasks.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </List>
  )
}

export default TaskList
