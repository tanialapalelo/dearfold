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

/** Lays a rope along a path, so that it starts to fall in the shape it had. */
export function makeRope(path: readonly (readonly [number, number])[], kick: (t: number) => readonly [number, number], seed: number): Rope {
  const random = randomFrom(seed)
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i]![0], y - path[i]![1]))
  const total = lengths.reduce((sum, length) => sum + length, 0)
  const count = Math.max(6, Math.round(total / 11))
  const at = (t: number): [number, number] => {
    let left = t * total
    let i = 0
    while (i < lengths.length - 1 && left > lengths[i]!) left -= lengths[i++]!
    const [a, b] = [path[i]!, path[i + 1]!]
    const part = left / (lengths[i] || 1)
    return [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part]
  }
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count
    const [x, y] = at(t)
    const [vx, vy] = kick(t)
    return { x, y, px: x - (vx + (random() - 0.5) * 40) * STEP, py: y - (vy + (random() - 0.5) * 40) * STEP }
  })
  return { points, link: total / count, sway: random() * 6, age: 0 }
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
