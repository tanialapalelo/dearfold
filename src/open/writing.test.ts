import { expect, it } from 'vitest'
import { writingTimes } from './writing'

it('gives every letter a time, one after the other', () => {
  const text = 'Dear you,\n\nMerry Christmas 🎄. Me'
  const times = writingTimes(text)
  expect(times).toHaveLength(text.length)
  expect(times).toEqual([...times].sort((a, b) => a - b))
})

it('rests after a comma longer than after a letter', () => {
  const [a, b] = [writingTimes('a,b'), writingTimes('aab')]
  expect(a[2]! - a[1]!).toBeGreaterThan(b[2]! - b[1]! + 80)
})

it('never takes longer than the limit, also for the longest letter', () => {
  expect(writingTimes('Hello, you. '.repeat(83)).at(-1)).toBeLessThanOrEqual(9000)
  expect(writingTimes('')).toEqual([])
})
