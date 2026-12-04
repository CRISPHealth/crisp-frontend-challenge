import React, { useState, useCallback } from 'react'
import PropTypes from 'prop-types'
import { Box, Button, List, Paper, TextField, Typography } from '@mui/material'
import { CategoryField } from './categoryfield.jsx'
import { DueDateField } from './duedatefield.jsx'
import { getTranslation } from '../helpers'
import { useToday } from '../hooks/useToday.js'
import { TaskRow } from './taskrow.jsx'

export const TaskList = ({ tasks, undo, dispatch }) => {
  const undoLabel = undo ? (undo.type === 'remove' ? 'undoAdd' : 'undoDelete') : 'undo'

  const [draft, setDraft] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [category, setCategory] = useState('')
  const today = useToday()

  const add = useCallback((event) => {
    event.preventDefault()
    const title = draft.trim()
    if (!title) return
    const random = crypto.getRandomValues(new Uint8Array(16))
    const id = Array.from(random, byte => byte.toString(16).padStart(2, '0')).join('')
    dispatch({
      type: 'todo/add',
      task: { id, title, dueDate: dueDate || null, category: category.trim() || null, createdAt: Date.now(), completedAt: null },
    })
    setDraft('')
    setDueDate('')
    setCategory('')
  }, [ draft, dueDate, category, dispatch ])

  return (
    <Box component="section">
      <Box className="page-heading">
        <Typography component="h1" className="page-title">{getTranslation('tasks')}</Typography>
        <Button variant="outlined" disabled={!undo} onClick={() => dispatch({ type: 'todo/undo' })}>
          {getTranslation(undoLabel)}
        </Button>
      </Box>
      <Paper variant="outlined" className="panel">
        <Box component="form" className="task-form" onSubmit={add}>
          <TextField
            className="task-input"
            size="small"
            inputProps={{ 'aria-label': getTranslation('newTask') }}
            placeholder={getTranslation('newTaskPlaceholder')}
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
          <DueDateField value={dueDate} onChange={setDueDate} />
          <CategoryField value={category} onChange={setCategory} />
          <Button type="submit" variant="contained" disableElevation disabled={!draft.trim()}>
            {getTranslation('addTask')}
          </Button>
        </Box>
        {tasks.length ? (
          <List disablePadding className="task-list">
            {tasks.map(task => <TaskRow key={task.id} task={task} dispatch={dispatch} today={today} />)}
          </List>
        ) : <Typography className="empty">{getTranslation('noTasks')}</Typography>}
      </Paper>
    </Box>
  )
}

TaskList.propTypes = {
  tasks: PropTypes.arrayOf(PropTypes.object).isRequired,
  undo: PropTypes.shape({ type: PropTypes.oneOf(['remove', 'restore']).isRequired }),
  dispatch: PropTypes.func.isRequired,
}