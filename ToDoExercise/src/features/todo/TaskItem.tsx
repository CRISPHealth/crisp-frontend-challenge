import { useState, type KeyboardEvent } from 'react'
import {
  Checkbox,
  IconButton,
  ListItem,
  ListItemIcon,
  ListItemText,
  TextField,
} from '@mui/material'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import SaveIcon from '@mui/icons-material/Save'
import { useAppDispatch } from '../../store/hooks'
import { deleteTask, editTask, toggleTask } from '../../store/tasksSlice'
import type { Task } from '../../store/types'
import styles from './TaskItem.module.css'

type Props = { task: Task }

function TaskItem({ task }: Props) {
  const dispatch = useAppDispatch()
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState(task.title)

  const startEditing = () => {
    setDraft(task.title)
    setIsEditing(true)
  }

  const save = () => {
    dispatch(editTask({ id: task.id, title: draft }))
    setIsEditing(false)
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') save()
    if (event.key === 'Escape') setIsEditing(false)
  }

  return (
    <ListItem
      divider
      sx={{ pr: 12 }}
      secondaryAction={
        <>
          {isEditing ? (
            <IconButton aria-label={`Save "${task.title}"`} onClick={save}>
              <SaveIcon />
            </IconButton>
          ) : (
            <IconButton
              aria-label={`Edit "${task.title}"`}
              onClick={startEditing}
            >
              <EditIcon />
            </IconButton>
          )}
          <IconButton
            edge="end"
            aria-label={`Delete "${task.title}"`}
            onClick={() => dispatch(deleteTask(task.id))}
          >
            <DeleteIcon />
          </IconButton>
        </>
      }
    >
      <ListItemIcon>
        <Checkbox
          edge="start"
          checked={task.completed}
          onChange={() => dispatch(toggleTask(task.id))}
          inputProps={{ 'aria-label': `Complete "${task.title}"` }}
        />
      </ListItemIcon>

      {isEditing ? (
        <TextField
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          size="small"
          fullWidth
          autoFocus
          inputProps={{ 'aria-label': 'Edit task title' }}
        />
      ) : (
        <ListItemText
          primary={task.title}
          className={task.completed ? styles.completed : undefined}
        />
      )}
    </ListItem>
  )
}

export default TaskItem
