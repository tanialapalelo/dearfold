import { expect, it } from 'vitest'
import { contains, cutPieces } from './pieces'

const pieces = cutPieces(300, 400, 5, 7, 123)

it('covers the whole paper, so every touch finds a piece', () => {
  for (let x = 1; x < 300; x += 7) {
    for (let y = 1; y < 400; y += 7) {
      expect(pieces.filter((p) => contains(p.outline, x, y)).length, `${x},${y}`).toBeGreaterThan(0)
    }
  }
})

it('cuts the same gift the same way every time', () => {
  expect(cutPieces(300, 400, 5, 7, 123)).toEqual(pieces)
  expect(cutPieces(300, 400, 5, 7, 124)).not.toEqual(pieces)
})

it('gives neighbours the same torn line', () => {
  expect(pieces[0]!.sides[1]!.other).toBe(1)
  expect(pieces[0]!.sides[1]!.line).toBe(pieces[1]!.sides[3]!.line)
})
