import { expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { Metrics } from './metrics.jsx'

test('renders completed and open counts with a formatted completion time', () => {
  render(<Metrics tasks={[
    { createdAt: 0, completedAt: 2000 },
    { createdAt: 0, completedAt: null },
  ]} />)

  expect(within(screen.getByText('Completed tasks').parentElement).getByText('1')).toBeTruthy()
  expect(within(screen.getByText('Open tasks').parentElement).getByText('1')).toBeTruthy()
  expect(within(screen.getByText('Average completion time').parentElement).getByText('Under a minute')).toBeTruthy()
})