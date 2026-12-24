import { LIMITS, SHEET, type Spot } from '../../../gift/types'

export type Kind = 'sticker' | 'text'

const SIZES = { sticker: LIMITS.stickerSize, text: LIMITS.textSize }
const FIRST_SIZE = { sticker: 72, text: 28 }
const SIZE_STEP = { sticker: 8, text: 4 }
const TURN_STEP = 15
const MOST = { sticker: LIMITS.stickers, text: LIMITS.texts }

const between = (value: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(value)))

/** Whole numbers, the middle on the sheet, the size within its limits. `height` is the height of the sheet. */
export function keepInside(spot: Spot, kind: Kind, height: number): Spot {
  return {
    x: between(spot.x, 0, SHEET.width),
    y: between(spot.y, 0, height),
    size: between(spot.size, SIZES[kind].min, SIZES[kind].max),
    turn: spot.turn,
  }
}

export const move = (spot: Spot, kind: Kind, dx: number, dy: number, height: number): Spot =>
  keepInside({ ...spot, x: spot.x + dx, y: spot.y + dy }, kind, height)

export const resize = (spot: Spot, kind: Kind, direction: 1 | -1): Spot => ({
  ...spot,
  size: between(spot.size + direction * SIZE_STEP[kind], SIZES[kind].min, SIZES[kind].max),
})

/** Degrees stay from -180 up to 180. Right is clockwise. */
export const turn = (spot: Spot, direction: 1 | -1): Spot => ({
  ...spot,
  turn: ((((spot.turn + direction * TURN_STEP + 180) % 360) + 360) % 360) - 180,
})

/**
 * Where a new thing goes: below most letters, and a little elsewhere for each one that is already there.
 * A text starts in the middle, where it has the most room.
 */
export function startSpot(kind: Kind, count: number, height: number): Spot {
  const x = SHEET.width / 2 + (kind === 'text' ? 0 : ((count % 5) - 2) * 28)
  const y = Math.min(height, SHEET.height) * 0.7 + ((count % 4) - 1.5) * 34
  return keepInside({ x, y, size: FIRST_SIZE[kind], turn: 0 }, kind, height)
}

export const canAdd = (kind: Kind, count: number) => count < MOST[kind]
