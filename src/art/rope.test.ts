import { expect, it } from 'vitest'
import { makeRope, moveRope } from './rope'

it('falls without stretching or breaking', () => {
  const rope = makeRope([[0, 100], [300, 100]], (t) => [(t - 0.5) * 500, -200], 3)
  for (let i = 0; i < 90; i++) moveRope(rope, 1 / 60)
  let length = 0
  rope.points.forEach((p, i) => {
    expect(Number.isFinite(p.x + p.y)).toBe(true)
    if (i) length += Math.hypot(p.x - rope.points[i - 1]!.x, p.y - rope.points[i - 1]!.y)
  })
  expect(length).toBeGreaterThan(260)
  expect(length).toBeLessThan(340)
  expect(Math.min(...rope.points.map((p) => p.y))).toBeGreaterThan(400)
})
