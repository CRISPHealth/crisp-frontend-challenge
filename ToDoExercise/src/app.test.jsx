import { expect, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { Provider } from 'react-redux'
import App from './app.jsx'
import { store } from './store.js'

test('navigates from Tasks to Metrics', async () => {
  window.location.hash = '#/'
  render(<Provider store={store}><App /></Provider>)

  expect(screen.getByRole('heading', { name: 'Tasks' })).toBeTruthy()
  fireEvent.click(screen.getByRole('link', { name: 'Metrics' }))
  expect(await screen.findByRole('heading', { name: 'Metrics' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Metrics' }).getAttribute('aria-current')).toBe('page')
})