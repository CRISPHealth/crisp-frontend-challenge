import { expect, jest, test } from '@jest/globals'
import { getTranslation } from './gettranslation.js'

test('falls back to English for an unsupported browser locale', () => {
  // Mock a value that can't ever happen
  const languages = jest.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['fr-FR-unsupported'])
  try {
    expect(getTranslation('categoryOptional')).toBe('Category (optional)')
  } finally {
    languages.mockRestore()
  }
})