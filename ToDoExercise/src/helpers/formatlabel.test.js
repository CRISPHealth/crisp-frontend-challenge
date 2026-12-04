import { expect, test } from '@jest/globals'
import { formatLabel } from './formatlabel.js'

test('interpolates multiple and repeated placeholders', () => {
  expect(formatLabel('{name}: {count} ({name})', { name: 'Work', count: 2 })).toBe('Work: 2 (Work)')
})