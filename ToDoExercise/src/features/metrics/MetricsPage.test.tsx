import { screen, within } from '@testing-library/react'
import type { Task } from '../../store/types'
import { renderWithStore } from '../../test/renderWithStore'
import MetricsPage from './MetricsPage'

const task = (over: Partial<Task>): Task => ({
  id: 'x',
  title: 'x',
  completed: false,
  createdAt: 0,
  completedAt: null,
  ...over,
})

const card = (label: string) =>
  within(screen.getByRole('region', { name: label }))

it('shows each metric in its own card', () => {
  renderWithStore(<MetricsPage />, {
    preloadedState: {
      tasks: {
        items: [
          task({ id: '1', completed: true, completedAt: 60_000 }),
          task({ id: '2', completed: true, completedAt: 120_000 }),
          task({ id: '3', completed: true, completedAt: 180_000 }),
          task({ id: '4' }),
        ],
        history: { past: [], future: [] },
      },
    },
  })

  expect(card('Tasks completed').getByText('3')).toBeInTheDocument()
  expect(card('Open tasks').getByText('1')).toBeInTheDocument()
  expect(card('Avg. time to complete').getByText('2m')).toBeInTheDocument()
})
