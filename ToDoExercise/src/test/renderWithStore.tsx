import type { ReactElement } from 'react'
import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import type { PreloadedState } from '@reduxjs/toolkit'
import { setupStore, type RootState } from '../store'

export function renderWithStore(
  ui: ReactElement,
  {
    preloadedState,
    route = '/',
  }: { preloadedState?: PreloadedState<RootState>; route?: string } = {},
) {
  const store = setupStore(preloadedState)
  const result = render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
    </Provider>,
  )
  return { store, ...result }
}
