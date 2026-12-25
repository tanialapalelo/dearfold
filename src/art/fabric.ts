/**
 * Ribbon drawn the way an illustrator would: flat color, a darker inside and a
 * fine line along each edge. No computed light, so it belongs with the clouds
 * and the cut-paper cards.
 */
type Ctx = CanvasRenderingContext2D
export interface Dye {
  dark: string
  base: string
  light: string
  /** Slanted stripes, as on a candy cane. */
  stripe?: string
}
export interface Row {
  x: number
  y: number
  /** Half the width that shows; below zero when the inside shows. */
  half: number
}

/** A ribbon along a line. `half` says how much of its width shows at each point. */
export function strip(points: { x: number; y: number }[], half: (i: number) => number): Row[] {
  return points.map((p, i) => ({ x: p.x, y: p.y, half: half(i) }))
}

/** The two edges of a ribbon, or two lines inside it, at `a` and `b` of its half width. */
export function edges(rows: Row[], a: number, b: number): [number, number][][] {
  const sides: [number, number][][] = [[], []]
  rows.forEach((row, i) => {
    const before = rows[Math.max(0, i - 1)]!
    const after = rows[Math.min(rows.length - 1, i + 1)]!
    const d = Math.hypot(after.x - before.x, after.y - before.y) || 1
    const nx = -(after.y - before.y) / d
    const ny = (after.x - before.x) / d
    // Even a ribbon seen from its side has some thickness.
    const w = Math.sign(row.half || 1) * Math.max(0.9, Math.abs(row.half))
    sides[0]!.push([row.x + nx * w * a, row.y + ny * w * a])
    sides[1]!.push([row.x + nx * w * b, row.y + ny * w * b])
  })
  return sides
}

export function drawStrip(ctx: Ctx, rows: Row[], dye: Dye, forked = false): void {
  // Each stretch that shows one side is a single shape, so there are no seams.
  const stretches: Row[][] = []
  rows.forEach((row, i) => {
    const last = stretches.at(-1)
    if (last && last[0]!.half < 0 === row.half < 0) last.push(row)
    else stretches.push(i ? [{ ...rows[i - 1]!, half: Math.sign(row.half || 1) * 0.9 }, row] : [row])
  })
  const inside = stretches.filter((s) => s.at(-1)!.half < 0)
  const front = stretches.filter((s) => s.at(-1)!.half >= 0)
  for (const stretch of [...inside, ...front]) {
    if (stretch.length < 2) continue
    const back = stretch.at(-1)!.half < 0
    const [one, two] = edges(stretch, -1, 1) as [[number, number][], [number, number][]]
    const end = stretch.at(-1)!
    const fork: [number, number][] = forked && end === rows.at(-1) ? [notch(rows)] : []
    shape(ctx, [...one, ...fork, ...two.reverse()])
    ctx.fillStyle = back ? inner(dye) : dye.base
    ctx.fill()
    if (dye.stripe) stripes(ctx, stretch, back ? tint(dye.stripe, 0.7) : dye.stripe)
    if (back) continue
    ctx.lineWidth = 0.7
    ctx.strokeStyle = tint(dye.light, 0.8)
    for (const line of edges(stretch, -0.74, 0.74)) {
      trace(ctx, line)
      ctx.stroke()
    }
  }
}

/** Stripes that follow the ribbon, evenly spaced along it. */
function stripes(ctx: Ctx, rows: Row[], color: string): void {
  const [one, two] = edges(rows, -1, 1) as [[number, number][], [number, number][]]
  const along = [0]
  rows.slice(1).forEach((row, i) => along.push(along[i]! + Math.hypot(row.x - rows[i]!.x, row.y - rows[i]!.y)))
  const at = (side: [number, number][], d: number): [number, number] => {
    const next = Math.max(1, along.findIndex((a) => a >= d))
    const t = (d - along[next - 1]!) / (along[next]! - along[next - 1]! || 1)
    const [a, b] = [side[next - 1]!, side[next]!]
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  }
  const long = along.at(-1)!
  const inside = (d: number) => Math.min(long, Math.max(0, d))
  ctx.fillStyle = color
  for (let d = -6; d < long; d += 13) {
    if (d + 12 <= 0) continue
    shape(ctx, [at(one, inside(d)), at(one, inside(d + 6)), at(two, inside(d + 12)), at(two, inside(d + 6))])
    ctx.fill()
  }
}

function notch(rows: Row[]): [number, number] {
  const end = rows.at(-1)!
  const before = rows.at(-3) ?? rows[0]!
  const d = Math.hypot(end.x - before.x, end.y - before.y) || 1
  const deep = Math.abs(end.half) * 0.95
  return [end.x - ((end.x - before.x) / d) * deep, end.y - ((end.y - before.y) / d) * deep]
}

/** The small piece around the middle, pulled together. */
export function drawKnot(ctx: Ctx, dye: Dye): void {
  ctx.beginPath()
  ctx.moveTo(-5.5, -7)
  ctx.bezierCurveTo(-2, -9, 3, -8.6, 6, -6.4)
  ctx.bezierCurveTo(7.4, -2, 7, 3.5, 5.4, 7.4)
  ctx.bezierCurveTo(2, 9, -3, 8.6, -6, 6.6)
  ctx.bezierCurveTo(-7.2, 2.5, -7, -3, -5.5, -7)
  ctx.fillStyle = dye.base
  ctx.fill()
  crease(ctx, [-2, -7.5, -4, -2, -3, 3, -2, 7], 1.3, tint(dye.dark, 0.42))
  crease(ctx, [2.4, -7.4, 1, -3, 2.6, 2, 2.4, 6], 1.2, tint(dye.dark, 0.34))
  crease(ctx, [-4.6, -5, -6, -1, -5, 3, -4.4, 5], 1, tint(dye.light, 0.8))
}

/** A stroke of a round brush: thin where it starts and ends. */
function crease(ctx: Ctx, c: number[], width: number, color: string): void {
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c as [number, number, number, number, number, number, number, number]
  const at = (a: number, b: number, d: number, e: number, t: number) => a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * d * t * t * (1 - t) + e * t ** 3
  const rows = Array.from({ length: 15 }, (_, i) => {
    const t = i / 14
    return { x: at(x0, x1, x2, x3, t), y: at(y0, y1, y2, y3, t), half: Math.sin(Math.PI * t) ** 0.8 * width }
  })
  const sides: [number, number][][] = [[], []]
  rows.forEach((row, i) => {
    const a = rows[Math.max(0, i - 1)]!
    const b = rows[Math.min(14, i + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    for (const side of [0, 1]) {
      const w = ((side ? 1 : -1) * row.half) / 2
      sides[side]!.push([row.x - ((b.y - a.y) / d) * w, row.y + ((b.x - a.x) / d) * w])
    }
  })
  shape(ctx, [...sides[0]!, ...sides[1]!.reverse()])
  ctx.fillStyle = color
  ctx.fill()
}

function shape(ctx: Ctx, points: [number, number][]): void {
  trace(ctx, points)
  ctx.closePath()
}

function trace(ctx: Ctx, points: [number, number][]): void {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
}

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const tint = (hex: string, alpha: number) => `rgb(${parts(hex).join(' ')} / ${alpha})`

/** The inside of the ribbon: its color, some way towards the shadow. */
function inner(dye: Dye): string {
  const dark = parts(dye.dark)
  return `rgb(${parts(dye.base).map((n, i) => Math.round(n + (dark[i]! - n) * 0.34)).join(' ')})`
}

/** A smooth curve through the points, so that ribbon never has a corner. */
export function rounded(points: { x: number; y: number }[], between = 3): { x: number; y: number }[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!
  const curve = (a: number, b: number, c: number, d: number, t: number) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  return Array.from({ length: (points.length - 1) * between + 1 }, (_, n) => {
    const i = Math.floor(n / between)
    const t = n / between - i
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    return { x: curve(a.x, b.x, c.x, d.x, t), y: curve(a.y, b.y, c.y, d.y, t) }
  })
}
