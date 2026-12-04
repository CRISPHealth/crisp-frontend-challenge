import { expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { useReducer } from 'react'
import { getTranslation } from '../helpers'
import { taskReducer } from '../tasks'
import { TaskList } from './tasklist.jsx'

test('submits a new task with its typed category', () => {
  const dispatch = jest.fn()
  render(<TaskList tasks={[]} undo={null} dispatch={dispatch} />)
  const title = screen.getByRole('textbox', { name: 'New task' })
  fireEvent.change(title, { target: { value: 'Write notes' } })
  fireEvent.change(screen.getByRole('textbox', { name: 'Category (optional)' }), { target: { value: 'Work' } })
  fireEvent.click(screen.getByRole('button', { name: getTranslation('addTask') }))

  expect(dispatch).toHaveBeenCalledWith({
    type: 'todo/add',
    task: { id: expect.any(String), title: 'Write notes', category: 'Work', dueDate: null, createdAt: expect.any(Number), completedAt: null },
  })
  expect(title.value).toBe('')
})

const renderTaskList = (tasks) => {
  const TestTaskList = () => {
    const [state, dispatch] = useReducer(taskReducer, { tasks, undo: null })
    return <TaskList tasks={state.tasks} undo={state.undo} dispatch={dispatch} />
  }

  render(<TestTaskList />)
}

test('removes the task when the user clicks Undo add', () => {
  renderTaskList([])

  fireEvent.change(screen.getByRole('textbox', { name: getTranslation('newTask') }), {
    target: { value: 'Write notes' },
  })
  fireEvent.click(screen.getByRole('button', { name: getTranslation('addTask') }))
  expect(screen.getByRole('checkbox', { name: 'Write notes' })).toBeTruthy()

  fireEvent.click(screen.getByRole('button', { name: getTranslation('undoAdd') }))

  expect(screen.queryByRole('checkbox', { name: 'Write notes' })).toBeNull()
  expect(screen.getByRole('button', { name: getTranslation('undo') }).disabled).toBe(true)
})

test('restores the task when the user clicks Undo delete', () => {
  const task = { id: 'notes', title: 'Write notes', category: 'Work', createdAt: 0, completedAt: null }
  renderTaskList([task])

  fireEvent.click(screen.getByRole('button', { name: 'Delete Write notes' }))
  expect(screen.queryByRole('checkbox', { name: task.title })).toBeNull()

  fireEvent.click(screen.getByRole('button', { name: getTranslation('undoDelete') }))

  expect(screen.getByRole('checkbox', { name: task.title })).toBeTruthy()
  expect(screen.getByText(task.category)).toBeTruthy()
  expect(screen.getByRole('button', { name: getTranslation('undo') }).disabled).toBe(true)
})