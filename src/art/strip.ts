import type { Point } from './pieces'
import { randomFrom } from './random'

/**
 * A strip of paper that is pulled off. In its own frame it starts at x = 0 and
 * runs along x; `sides` are the two torn edges.
 */
export const STRIP = { length: 150, half: 72 } as const

export interface Strip {
  /** Both edges, from the start to the end: [x, y] with y below and above 0. */
  sides: [Point[], Point[]]
}

export function makeStrip(seed: number): Strip {
  const random = randomFrom(seed)
  const width = 42 + random() * 17
  const side = (sign: number): Point[] => {
    const a = random() * 6
    const b = random() * 6
    const points: Point[] = []
    for (let x = 0; x <= STRIP.length + 6; x += 3) {
      // Narrow where the finger took hold, then wider, never straight.
      const start = Math.min(1, Math.sqrt(x / 46))
      const drift = Math.sin(x / 31 + a) * 7 + Math.sin(x / 12 + b) * 2.6
      const y = start * (width + drift) + (random() - 0.5) * 3.2
      points.push([x, sign * Math.min(STRIP.half - 3, Math.max(1.5, y))])
    }
    return points
  }
  return { sides: [side(-1), side(1)] }
}

/** The outline of the first `end` units of a strip. */
export function stripOutline(strip: Strip, end: number, ragged?: () => number): Point[] {
  const cut = (side: Point[]) => side.filter(([x]) => x <= end)
  const [top, bottom] = strip.sides.map(cut) as [Point[], Point[]]
  const from = top.at(-1)![1]
  const to = bottom.at(-1)![1]
  const across: Point[] = []
  for (let i = 0; i <= 12; i++) {
    across.push([end + (ragged ? (ragged() - 0.5) * 9 : 0), from + ((to - from) * i) / 12])
  }
  return [...top, ...across, ...bottom.toReversed()]
}

/** Turns a point of the strip into a point of the paper. */
export function onPaper([x, y]: Point, start: Point, angle: number): Point {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return [start[0] + x * c - y * s, start[1] + x * s + y * c]
}

/** Where the paper folds when the loose end is `pulled` away from the start. */
export const FLAT = 0.86
export const CURL = 9
export function foldAt(pulled: number): number {
  return Math.min(STRIP.length, (pulled + Math.PI * CURL * FLAT) / (1 + FLAT))
}
