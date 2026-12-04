import { expect, test } from '@jest/globals'
import { act, screen } from '@testing-library/react'

test('mounts the application and sets its document title', async () => {
  document.body.innerHTML = '<div id="root"></div>'
  await act(async () => { await import('./main.jsx') })

  const heading = await screen.findByRole('heading', { name: 'Tasks' })
  expect(document.getElementById('root').contains(heading)).toBe(true)
  expect(document.title).toBe('ToDo')
})