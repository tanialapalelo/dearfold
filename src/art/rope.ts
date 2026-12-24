import { randomFrom } from './random'

/** A loose ribbon: points held together at equal distances, falling freely. */
export interface Rope {
  points: { x: number; y: number; px: number; py: number }[]
  link: number
  sway: number
  age: number
}

const GRAVITY = 1050
const STEP = 1 / 120

export function makeRope(from: readonly [number, number], to: readonly [number, number], kick: (t: number) => readonly [number, number], seed: number): Rope {
  const random = randomFrom(seed)
  const count = Math.max(6, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 11))
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count
    const x = from[0] + (to[0] - from[0]) * t
    const y = from[1] + (to[1] - from[1]) * t
    const [vx, vy] = kick(t)
    return { x, y, px: x - (vx + (random() - 0.5) * 40) * STEP, py: y - (vy + (random() - 0.5) * 40) * STEP }
  })
  return { points, link: Math.hypot(to[0] - from[0], to[1] - from[1]) / count, sway: random() * 6, age: 0 }
}

export function moveRope(rope: Rope, dt: number): void {
  for (let left = dt; left > 1e-6; left -= STEP) {
    rope.age += STEP
    rope.points.forEach((p, i) => {
      // Air holds cloth back, unevenly, so it snakes on its way down.
      const vx = (p.x - p.px) * 0.985
      const vy = (p.y - p.py) * 0.985
      const air = Math.sin(rope.age * 5 + i * 0.3 + rope.sway) * 380
      p.px = p.x
      p.py = p.y
      p.x += vx + air * STEP * STEP
      p.y += vy + GRAVITY * STEP * STEP
    })
    for (let round = 0; round < 5; round++) {
      for (let i = 1; i < rope.points.length; i++) hold(rope.points[i - 1]!, rope.points[i]!, rope.link, 1)
      // Satin does not fold sharply.
      for (let i = 2; i < rope.points.length; i++) hold(rope.points[i - 2]!, rope.points[i]!, rope.link * 1.75, 0.12, true)
    }
  }
}

function hold(a: { x: number; y: number }, b: { x: number; y: number }, length: number, strength: number, onlyPush = false) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const now = Math.hypot(dx, dy) || 0.001
  if (onlyPush && now > length) return
  const move = ((now - length) / now) * 0.5 * strength
  a.x += dx * move
  a.y += dy * move
  b.x -= dx * move
  b.y -= dy * move
}
