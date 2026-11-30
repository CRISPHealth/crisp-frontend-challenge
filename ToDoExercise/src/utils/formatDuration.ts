const SECOND = 1_000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const UNITS: [label: string, size: number][] = [
  ['d', DAY],
  ['h', HOUR],
  ['m', MINUTE],
  ['s', SECOND],
]

export function formatDuration(ms: number | null): string {
  if (ms === null) return '—' // no completed tasks yet
  if (ms < SECOND) return '<1s'

  const parts: string[] = []
  let remaining = ms
  for (const [label, size] of UNITS) {
    const amount = Math.floor(remaining / size)
    remaining -= amount * size
    if (amount > 0) parts.push(`${amount}${label}`)
  }

  return parts.slice(0, 2).join(' ')
}
