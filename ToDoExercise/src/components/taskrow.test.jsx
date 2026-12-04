import { expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { TaskRow } from './taskrow.jsx'

const task = { id: 'task', title: 'Review notes', category: 'Work', dueDate: '2026-12-01', createdAt: 0, completedAt: null }

const renderTaskRow = () => {
  const dispatch = jest.fn()
  render(<ul><TaskRow task={task} today="2026-12-02" dispatch={dispatch} /></ul>)
  return dispatch
}

test('shows category and overdue status and dispatches completion', () => {
  const dispatch = renderTaskRow()

  expect(screen.getByText('Work')).toBeTruthy()
  expect(screen.getByText('Overdue')).toBeTruthy()
  fireEvent.click(screen.getByRole('checkbox', { name: task.title }))
  expect(dispatch).toHaveBeenCalledWith({ type: 'todo/toggle', id: task.id, now: expect.any(Number) })
})

test('Edit opens the form with the current title, due date, and category', () => {
  const dispatch = renderTaskRow()

  fireEvent.click(screen.getByRole('button', { name: 'Edit Review notes' }))

  expect(screen.getByRole('textbox', { name: 'Edit task title' }).value).toBe(task.title)
  expect(screen.getByLabelText('Due date (optional)').value).toBe(task.dueDate)
  expect(screen.getByRole('textbox', { name: 'Category (optional)' }).value).toBe(task.category)
  expect(dispatch).not.toHaveBeenCalled()
})

test('Save dispatches trimmed updates and closes the edit form', () => {
  const dispatch = renderTaskRow()
  fireEvent.click(screen.getByRole('button', { name: 'Edit Review notes' }))
  fireEvent.change(screen.getByRole('textbox', { name: 'Edit task title' }), {
    target: { value: '  Updated notes  ' },
  })
  fireEvent.change(screen.getByLabelText('Due date (optional)'), { target: { value: '2026-12-15' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Category (optional)' }), {
    target: { value: '  Personal  ' },
  })

  fireEvent.click(screen.getByRole('button', { name: 'Save' }))

  expect(dispatch).toHaveBeenCalledTimes(1)
  expect(dispatch).toHaveBeenCalledWith({
    type: 'todo/edit',
    id: task.id,
    title: 'Updated notes',
    dueDate: '2026-12-15',
    category: 'Personal',
  })
  expect(screen.queryByRole('textbox', { name: 'Edit task title' })).toBeNull()
  expect(screen.getByRole('button', { name: 'Edit Review notes' })).toBeTruthy()
})