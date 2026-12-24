/**
 * Satin as a small three-dimensional cloth: rows of points along the ribbon,
 * a few across it. Light follows the threads, so folds shade themselves.
 */
type Ctx = CanvasRenderingContext2D
export type P3 = readonly [number, number, number]
export type Cloth = P3[][]
export interface Dye {
  dark: string
  base: string
  light: string
}

const LIGHT = unit([-0.45, -0.62, 0.64])
/** Halfway between the light and the eye. */
const HALF = unit([LIGHT[0], LIGHT[1], LIGHT[2] + 1])
const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t))
  return c * c * (3 - 2 * c)
}

/** @param glint where a band of light crosses, in the units of the cloth */
export function drawCloth(ctx: Ctx, cloth: Cloth, dye: Dye, glint = -999): void {
  const colors = [dye.dark, dye.base, dye.light].map(rgb) as [number[], number[], number[]]
  const faces: { z: number; path: P3[]; color: string }[] = []
  // Taken over two steps, so that light flows from one face to the next.
  const lengthwise = cloth.map((_, i) => cloth[i]!.map((_, j) => sub(cloth[Math.min(cloth.length - 1, i + 1)]![j]!, cloth[Math.max(0, i - 1)]![j]!)))
  const crosswise = cloth.map((row) => row.map((_, j) => sub(row[Math.min(row.length - 1, j + 1)]!, row[Math.max(0, j - 1)]!)))
  for (let i = 1; i < cloth.length; i++) {
    const before = cloth[i - 1]!
    const row = cloth[i]!
    for (let j = 1; j < row.length; j++) {
      const path = [before[j - 1]!, before[j]!, row[j]!, row[j - 1]!]
      const around = (of: P3[][]) => add(add(of[i - 1]![j - 1]!, of[i - 1]![j]!), add(of[i]![j - 1]!, of[i]![j]!))
      const along = unit(around(lengthwise))
      const across = around(crosswise)
      let normal = unit(cross(along, across))
      const inside = normal[2] < 0
      if (inside) normal = [-normal[0], -normal[1], -normal[2]]
      const x = (path[0]![0] + path[2]![0]) / 2
      const y = (path[0]![1] + path[2]![1]) / 2
      // Threads that run across the light shine over their whole length.
      const shine = Math.sqrt(Math.max(0, 1 - dot(along, HALF) ** 2)) ** 14 * Math.max(0, dot(normal, HALF)) ** 5
      const passing = Math.exp(-(((x + y * 0.35 - glint) / 26) ** 2)) * 0.35
      const tone = (0.2 + 0.42 * Math.max(0, dot(normal, LIGHT)) + 0.42 * shine + passing) * (inside ? 0.74 : 1)
      faces.push({ z: path.reduce((sum, p) => sum + p[2], 0), path, color: mix(colors, tone) })
    }
  }
  faces.sort((a, b) => a.z - b.z)
  ctx.lineWidth = 0.45
  ctx.lineJoin = 'round'
  for (const { path, color } of faces) {
    ctx.fillStyle = ctx.strokeStyle = color
    ctx.beginPath()
    path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
}

/** One loop of a bow. At the knot it is gathered into folds that open outwards. */
export function loopCloth(side: number, long: number, wide: number, rise: number, pulled: number, seed: number): Cloth {
  const left = 1 - pulled
  const length = long * (0.06 + 0.94 * left)
  const deep = 25 * (0.15 + 0.85 * left)
  return grid(60, 18, (t, v) => {
    const a = t * Math.PI * 2
    const s = Math.sin(a / 2)
    const open = smooth(s * 1.15)
    const half = wide * (0.3 + 0.7 * open)
    const gather = (1 - open) ** 1.1 * 3.1 * Math.cos(v * 7.4 + seed + (a > Math.PI ? 1.7 : 0))
    // The outer edge of a loop is longer than the inner one, so it flares.
    const x = length * s * s * (1 + 0.07 * v) + Math.sin(a * 2 + seed) * 1.2
    const y = v * half + Math.sin(a * 1.5 + seed) * 1.8 * open
    const z = deep * Math.sin(a) * s + gather + v * v * 2.2 * open
    const [ty, tz] = turn(y, z, 0.66)
    const [rx, ry] = turn(x, ty, rise)
    return [side * rx, ry, tz + 8]
  })
}

/** A loose end: it waves, turns over a little, and is cut like a swallow's tail. */
export function tailCloth(side: number, long: number, half: number, lean: number, seed: number): Cloth {
  const middle = (t: number) => [side * (3 + lean * t + 9 * Math.sin(t * 5.2 + seed) * t), 3 + long * t] as const
  return grid(56, 10, (t0, v) => {
    const t = t0 * (1 - (9 / long) * (1 - Math.abs(v)) * smooth((t0 - 0.75) * 4))
    const [x, y] = middle(t)
    const [bx, by] = middle(t + 0.01)
    const d = Math.hypot(bx - x, by - y)
    const over = 0.85 * Math.sin(t * 6.4 + seed * 1.7) * smooth(t * 2.2)
    const w = v * half * (0.42 + 0.58 * smooth(t * 4.5))
    const gather = (1 - smooth(t * 4)) * 2 * Math.cos(v * 6 + seed)
    return [
      x - ((by - y) / d) * w * Math.cos(over),
      y + ((bx - x) / d) * w * Math.cos(over),
      w * Math.sin(over) + 5 * Math.sin(t * 8 + seed) * smooth(t * 3) + gather,
    ]
  })
}

/** The short piece that is wrapped around the middle. */
export function knotCloth(loose: number): Cloth {
  const size = 1 + loose * 0.25
  return grid(18, 14, (t, v) => {
    const a = (t - 0.5) * 2.9
    const pinch = 1 - 0.2 * Math.cos(a)
    return [
      v * 7.2 * pinch * size + Math.sin(a * 1.6) * 0.9,
      Math.sin(a) * 9.6 * size + v * 1.1,
      Math.cos(a) * 8 + 20 + 1.3 * Math.cos(v * 7 + a),
    ]
  })
}

/** Ribbon that lies on the parcel. It is never quite flat. */
export function bandCloth(from: readonly [number, number], to: readonly [number, number], half: number, slack: number, seed: number): Cloth {
  const length = Math.hypot(to[0] - from[0], to[1] - from[1])
  const ux = (to[0] - from[0]) / length
  const uy = (to[1] - from[1]) / length
  return grid(Math.ceil(length / 7), 10, (t, v) => {
    const at = t * length
    const aside = Math.sin(at / 34 + seed) * slack * 6 * Math.sin(t * Math.PI)
    const w = v * half + aside
    const z = 1.5 * Math.sin(at / 27 + seed + v * 0.7) + 0.9 * Math.sin(at / 11 + seed * 2) * (0.3 + slack * 2) - v ** 4 * 1.6
    return [from[0] + ux * at - uy * w, from[1] + uy * at + ux * w, z]
  })
}

/** A ribbon through these points; `over` says how far it is turned at each of them. */
export function strandCloth(rough: { x: number; y: number }[], half: number, over: (i: number) => number): Cloth {
  const points = rounded(rough)
  return points.map((p, step) => {
    const i = step / BETWEEN
    const a = points[Math.max(0, step - 1)]!
    const b = points[Math.min(points.length - 1, step + 1)]!
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const turned = over(i)
    return Array.from({ length: 6 }, (_, j): P3 => {
      const w = ((j / 5) * 2 - 1) * half
      return [
        p.x - ((b.y - a.y) / d) * w * Math.cos(turned),
        p.y + ((b.x - a.x) / d) * w * Math.cos(turned),
        w * Math.sin(turned) + 4 * Math.sin(i * 0.5),
      ]
    })
  })
}

const BETWEEN = 3

/** A smooth curve through the points, so that cloth never has a corner. */
function rounded(points: { x: number; y: number }[]): { x: number; y: number }[] {
  const at = (i: number) => points[Math.min(points.length - 1, Math.max(0, i))]!
  const curve = (a: number, b: number, c: number, d: number, t: number) =>
    b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  return Array.from({ length: (points.length - 1) * BETWEEN + 1 }, (_, n) => {
    const i = Math.floor(n / BETWEEN)
    const t = n / BETWEEN - i
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    return { x: curve(a.x, b.x, c.x, d.x, t), y: curve(a.y, b.y, c.y, d.y, t) }
  })
}

function grid(rows: number, columns: number, at: (t: number, v: number) => P3): Cloth {
  return Array.from({ length: rows + 1 }, (_, i) => Array.from({ length: columns + 1 }, (_, j) => at(i / rows, (j / columns) * 2 - 1)))
}

function turn(a: number, b: number, by: number): [number, number] {
  return [a * Math.cos(by) - b * Math.sin(by), a * Math.sin(by) + b * Math.cos(by)]
}

function unit([x, y, z]: P3): P3 {
  const d = Math.hypot(x, y, z) || 1
  return [x / d, y / d, z / d]
}
const add = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
}

/** 0 is dark, 0.55 is the color itself, 1 is light. */
function mix([dark, base, light]: [number[], number[], number[]], tone: number): string {
  const [a, b, t] = tone < 0.55 ? [dark, base, tone / 0.55] : [base, light, Math.min(1, (tone - 0.55) / 0.45)]
  return `rgb(${a.map((n, i) => Math.round(n + (b[i]! - n) * t)).join(' ')})`
}
