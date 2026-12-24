import { expect, it } from 'vitest'
import { bandCloth, knotCloth, loopCloth, strandCloth, tailCloth, type Cloth } from './satin'

const wide = (cloth: Cloth) => Math.max(...cloth.flat().map((p) => p[0])) - Math.min(...cloth.flat().map((p) => p[0]))

it('makes cloth without a hole or a broken point', () => {
  const all = [
    loopCloth(1, 70, 14, -0.1, 0, 1), loopCloth(-1, 70, 14, -0.1, 1, 1), tailCloth(1, 120, 9, 30, 2), knotCloth(0),
    bandCloth([0, 0], [0, 400], 9, 1, 1), strandCloth([{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 5, y: 9 }], 9, () => 1),
  ]
  for (const cloth of all) expect(cloth.flat(2).every(Number.isFinite)).toBe(true)
})

it('pulls a loop through until almost nothing is left', () => {
  expect(wide(loopCloth(1, 70, 14, 0, 1, 1))).toBeLessThan(wide(loopCloth(1, 70, 14, 0, 0, 1)) / 4)
})
