import { expect, it } from 'vitest'
import { contains } from './pieces'
import { foldAt, makeStrip, onPaper, STRIP, stripOutline } from './strip'

it('never makes the same strip twice for different seeds, and always for the same one', () => {
  expect(makeStrip(4)).toEqual(makeStrip(4))
  expect(makeStrip(4)).not.toEqual(makeStrip(5))
})

it('stays inside the picture it is cut from', () => {
  for (let seed = 1; seed < 300; seed++) {
    for (const side of makeStrip(seed).sides) {
      for (const [, y] of side) expect(Math.abs(y)).toBeLessThan(STRIP.half)
    }
  }
})

it('only grows while it is pulled', () => {
  const strip = makeStrip(8)
  const short = stripOutline(strip, 60)
  const long = stripOutline(strip, 120)
  for (let x = 3; x < 57; x += 3) expect(contains(short, x, 0) && contains(long, x, 0)).toBe(true)
  expect(contains(short, 90, 0)).toBe(false)
  expect(contains(long, 90, 0)).toBe(true)
})

it('folds behind the finger, and not past the end of the strip', () => {
  expect(foldAt(100)).toBeLessThan(100)
  expect(foldAt(200)).toBeGreaterThan(foldAt(100))
  expect(foldAt(9999)).toBe(STRIP.length)
})

it('puts a strip where it was taken', () => {
  expect(onPaper([10, 0], [50, 60], Math.PI / 2).map(Math.round)).toEqual([50, 70])
})
