import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithStore } from '../../test/renderWithStore'
import TodoPage from './TodoPage'

const oneTask = {
  tasks: {
    items: [
      {
        id: '1',
        title: 'Draft',
        completed: false,
        createdAt: 0,
        completedAt: null,
      },
    ],
    history: { past: [], future: [] },
  },
}

it('adds a task, deletes it, and brings it back with undo', async () => {
  const user = userEvent.setup()
  renderWithStore(<TodoPage />)

  await user.type(screen.getByLabelText('New task'), 'Buy milk{Enter}')
  expect(screen.getByText('Buy milk')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Delete "Buy milk"' }))
  expect(screen.queryByText('Buy milk')).not.toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Undo' }))
  expect(screen.getByText('Buy milk')).toBeInTheDocument()
})

it('saves an edit with Enter and cancels one with Escape', async () => {
  const user = userEvent.setup()
  renderWithStore(<TodoPage />, { preloadedState: oneTask })

  await user.click(screen.getByRole('button', { name: 'Edit "Draft"' }))
  const field = screen.getByLabelText('Edit task title')
  await user.clear(field)
  await user.type(field, 'Final{Enter}')
  expect(screen.getByText('Final')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Edit "Final"' }))
  await user.type(screen.getByLabelText('Edit task title'), ' changed{Escape}')
  expect(screen.getByText('Final')).toBeInTheDocument()
  expect(screen.queryByLabelText('Edit task title')).not.toBeInTheDocument()
})

it('saves an edit with the Save button', async () => {
  const user = userEvent.setup()
  renderWithStore(<TodoPage />, { preloadedState: oneTask })

  await user.click(screen.getByRole('button', { name: 'Edit "Draft"' }))
  const field = screen.getByLabelText('Edit task title')
  await user.clear(field)
  await user.type(field, 'Final')
  await user.click(screen.getByRole('button', { name: 'Save "Draft"' }))

  expect(screen.getByText('Final')).toBeInTheDocument()
  expect(screen.queryByLabelText('Edit task title')).not.toBeInTheDocument()
})
