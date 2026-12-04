import { expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { DueDateField } from './duedatefield.jsx'

test('reports the selected due date in date-input format', () => {
  const onChange = jest.fn()
  render(<DueDateField value="" onChange={onChange} />)

  fireEvent.change(screen.getByLabelText('Due date (optional)'), { target: { value: '2026-12-15' } })
  expect(onChange).toHaveBeenCalledWith('2026-12-15')
})