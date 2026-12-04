import React, { useState, useCallback } from 'react'
import PropTypes from 'prop-types'
import { Box, Button, Checkbox, Chip, ListItem, TextField, Tooltip, Typography } from '@mui/material'
import { CategoryField } from './categoryfield.jsx'
import { DueDateField } from './duedatefield.jsx'
import { formatLabel, getTranslation } from '../helpers'

const dueDateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' })

export const TaskRow = ({ task, dispatch, today }) => {
  const done = task.completedAt !== null
  const overdue = !done && task.dueDate && task.dueDate < today

  const [draft, setDraft] = useState(null)
  const [dueDate, setDueDate] = useState('')
  const [category, setCategory] = useState('')

  const startEditing = useCallback(() => {
    setDraft(task.title)
    setDueDate(task.dueDate ?? '')
    setCategory(task.category ?? '')
  }, [ task.title, task.dueDate, task.category ])

  const save = useCallback((event) => {
    event.preventDefault()
    const title = draft.trim()
    if (!title) return
    dispatch({ type: 'todo/edit', id: task.id, title, dueDate: dueDate || null, category: category.trim() || null })
    setDraft(null)
  }, [ draft, task, dispatch, dueDate, category ] )

  return (
    <ListItem disableGutters className="task-row">
      <Checkbox
        size="small"
        inputProps={{ 'aria-label': task.title }}
        checked={done}
        onChange={() => dispatch({ type: 'todo/toggle', id: task.id, now: Date.now() })}
      />
      {draft === null ? (
        <>
          <Box className="task-details">
            <Tooltip
              describeChild
              title={formatLabel(getTranslation('createdAt'), { date: new Date(task.createdAt).toLocaleString() })}
            >
              <Typography component="span" className={done ? 'task-title done' : 'task-title'} tabIndex={0}>
                {task.title}
              </Typography>
            </Tooltip>
            {(task.category || task.dueDate) && (
              <Box className="task-meta">
                {task.category && <Chip size="small" className="category-badge" label={task.category} />}
                {task.dueDate && (
                  <span>
                    {getTranslation('due')}{' '}
                    <time dateTime={task.dueDate}>{dueDateFormatter.format(new Date(task.dueDate))}</time>
                  </span>
                )}
                {overdue && <Chip size="small" className="overdue-badge" label={getTranslation('overdue')} />}
              </Box>
            )}
          </Box>
          <Button
            variant="outlined"
            aria-label={formatLabel(getTranslation('editTask'), { task: task.title })}
            onClick={startEditing}
          >
            {getTranslation('edit')}
          </Button>
          <Button
            variant="outlined"
            aria-label={formatLabel(getTranslation('deleteTask'), { task: task.title })}
            onClick={() => dispatch({ type: 'todo/delete', id: task.id })}
          >
            {getTranslation('delete')}
          </Button>
        </>
      ) : (
        <Box component="form" className="task-form" onSubmit={save}>
          <TextField
            className="task-input"
            size="small"
            inputProps={{ 'aria-label': getTranslation('editTaskTitle') }}
            autoFocus
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
          <DueDateField value={dueDate} onChange={setDueDate} />
          <CategoryField value={category} onChange={setCategory} />
          <Button type="submit" variant="contained" disableElevation disabled={!draft.trim()}>
            {getTranslation('save')}
          </Button>
          <Button type="button" variant="outlined" onClick={() => setDraft(null)}>
            {getTranslation('cancel')}
          </Button>
        </Box>
      )}
    </ListItem>
  )
}

TaskRow.propTypes = {
  task: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    createdAt: PropTypes.number.isRequired,
    completedAt: PropTypes.number,
    dueDate: PropTypes.string,
    category: PropTypes.string,
  }).isRequired,
  dispatch: PropTypes.func.isRequired,
  today: PropTypes.string.isRequired,
}