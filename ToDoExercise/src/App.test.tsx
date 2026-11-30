import { screen } from '@testing-library/react'
import App from './App'
import { renderWithStore } from './test/renderWithStore'

// findBy waits, because lazy pages appear a moment after the first render.
it('shows the tasks page at /', async () => {
  renderWithStore(<App />)
  expect(
    await screen.findByRole('heading', { name: 'Tasks' }),
  ).toBeInTheDocument()
})

it('shows the metrics page at /metrics', async () => {
  renderWithStore(<App />, { route: '/metrics' })
  expect(
    await screen.findByRole('heading', { name: 'Metrics' }),
  ).toBeInTheDocument()
})

it('redirects unknown paths to the tasks page', async () => {
  renderWithStore(<App />, { route: '/nowhere' })
  expect(
    await screen.findByRole('heading', { name: 'Tasks' }),
  ).toBeInTheDocument()
})
