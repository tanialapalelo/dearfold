import { describe, expect, it } from 'vitest'
import { LIMITS, SHEET } from '../../../gift/types'
import { canAdd, keepInside, move, resize, startSpot, turn } from './place'

const spot = { x: 100, y: 100, size: 64, turn: 0 }

describe('keepInside', () => {
  it('rounds to whole units', () => {
    expect(keepInside({ ...spot, x: 10.4, y: 20.6 }, 'sticker', SHEET.height)).toMatchObject({ x: 10, y: 21 })
  })
  it('keeps the middle on the sheet', () => {
    expect(keepInside({ ...spot, x: -50, y: 9999 }, 'sticker', 600)).toMatchObject({ x: 0, y: 600 })
    expect(keepInside({ ...spot, x: 9999, y: -1 }, 'text', 600)).toMatchObject({ x: SHEET.width, y: 0 })
  })
  it('keeps the size within the limits of its kind', () => {
    expect(keepInside({ ...spot, size: 1 }, 'sticker', 480).size).toBe(LIMITS.stickerSize.min)
    expect(keepInside({ ...spot, size: 999 }, 'sticker', 480).size).toBe(LIMITS.stickerSize.max)
    expect(keepInside({ ...spot, size: 1 }, 'text', 480).size).toBe(LIMITS.textSize.min)
    expect(keepInside({ ...spot, size: 999 }, 'text', 480).size).toBe(LIMITS.textSize.max)
  })
})

describe('move', () => {
  it('adds the distance and stays inside', () => {
    expect(move(spot, 'sticker', 5.2, -3, 480)).toMatchObject({ x: 105, y: 97 })
    expect(move(spot, 'sticker', -500, 900, 480)).toMatchObject({ x: 0, y: 480 })
  })
})

describe('resize', () => {
  it('grows and shrinks by a step and stops at the limits', () => {
    expect(resize(spot, 'sticker', 1).size).toBeGreaterThan(64)
    expect(resize(spot, 'sticker', -1).size).toBeLessThan(64)
    expect(resize({ ...spot, size: LIMITS.stickerSize.max }, 'sticker', 1).size).toBe(LIMITS.stickerSize.max)
    expect(resize({ ...spot, size: LIMITS.textSize.min }, 'text', -1).size).toBe(LIMITS.textSize.min)
  })
  it('does not move it', () => {
    expect(resize({ ...spot, y: 470 }, 'sticker', 1)).toMatchObject({ x: 100, y: 470 })
  })
})

describe('turn', () => {
  it('turns right (up) and left (down) and wraps around at 180', () => {
    expect(turn(spot, 1).turn).toBe(15)
    expect(turn(spot, -1).turn).toBe(-15)
    expect(turn({ ...spot, turn: 175 }, 1).turn).toBe(-170)
    expect(turn({ ...spot, turn: -175 }, -1).turn).toBe(170)
  })
})

describe('startSpot', () => {
  it('is on the sheet, whole, within the limits and not always the same place', () => {
    const seen = new Set<string>()
    for (const kind of ['sticker', 'text'] as const) {
      for (let n = 0; n < 20; n++) {
        const s = startSpot(kind, n, SHEET.height)
        expect(s).toEqual(keepInside(s, kind, SHEET.height))
        seen.add(`${kind}${s.x},${s.y}`)
      }
    }
    expect(seen.size).toBeGreaterThan(5)
  })
})

describe('canAdd', () => {
  it('is off at the limit', () => {
    expect(canAdd('sticker', LIMITS.stickers - 1)).toBe(true)
    expect(canAdd('sticker', LIMITS.stickers)).toBe(false)
    expect(canAdd('text', LIMITS.texts - 1)).toBe(true)
    expect(canAdd('text', LIMITS.texts)).toBe(false)
  })
})

it('starts a text in the middle, so that a long one fits', () => {
  for (let count = 0; count < 5; count++) expect(startSpot('text', count, SHEET.height).x).toBe(SHEET.width / 2)
})
