import { expect, jest, test } from '@jest/globals'
import { fireEvent, render, screen } from '@testing-library/react'
import { CategoryField } from './categoryfield.jsx'

test('accepts typed categories through a text field', () => {
  const onChange = jest.fn()
  render(<CategoryField value="" onChange={onChange} />)

  fireEvent.change(screen.getByRole('textbox', { name: 'Category (optional)' }), { target: { value: 'Home' } })
  expect(onChange).toHaveBeenCalledWith('Home')
  expect(screen.queryByRole('combobox')).toBeNull()
})