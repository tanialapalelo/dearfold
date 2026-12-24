import { expect, it } from 'vitest'
import { edges, rounded, strip } from './fabric'

const line = Array.from({ length: 5 }, (_, i) => ({ x: 0, y: i * 10 }))

it('keeps the edges of a ribbon at its width', () => {
  const [one, two] = edges(strip(line, () => 9), -1, 1)
  expect(one!.every(([x]) => Math.abs(x) === 9)).toBe(true)
  expect(two!.every(([x]) => Math.abs(x) === 9)).toBe(true)
})

it('never draws a broken point, also when points lie on each other', () => {
  const rows = strip(rounded([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 5, y: 9 }]), (i) => Math.cos(i))
  expect(edges(rows, -1, 1).flat(2).every(Number.isFinite)).toBe(true)
})
