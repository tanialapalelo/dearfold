import { pick, RIBBON_COLORS } from '../gift/catalog'
import { drawKnot, drawStrip, rounded, strip, type Row } from './fabric'
import { makeRope, type Rope } from './rope'

type Ctx = CanvasRenderingContext2D
type Color = (typeof RIBBON_COLORS)[number]

/** Where the ribbon crosses, in parcel units (the parcel is 300 by 400). Off the middle, as people tie it. */
export const KNOT = { x: 116, y: 138 }
const W = 300
const H = 400
const HALF = 7

const ease = (t: number) => t * t * (3 - 2 * t)
const part = (t: number, from: number, to: number) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))))
/** One loop is pulled through before the other. */
const pulled = (loose: number, side: number) => (side > 0 ? part(loose, 0, 0.72) : part(loose, 0.28, 1))

/**
 * The ribbon while it is on the parcel.
 * @param loose 0 is tied, 1 is when the loops are pulled through
 */
export function drawRibbon(ctx: Ctx, style: string, colorId: string, loose: number): void {
  if (style === 'none') return
  const color = pick(RIBBON_COLORS, colorId)
  if (style === 'twine') return drawTwine(ctx, color, loose)
  const { x, y } = KNOT
  lay(ctx, 2, 0.26, [0, y - 20, W, y + 20], (on) => drawStrip(on, band([0, y], [W, y], loose, 1), color))
  lay(ctx, 2.4, 0.28, [x - 20, 0, x + 20, H], (on) => drawStrip(on, band([x, 0], [x, H], loose, 4), color))
  if (style !== 'bow') return
  const [left, right] = [pulled(loose, -1), pulled(loose, 1)]
  ctx.save()
  ctx.translate(x, y)
  lay(ctx, 4, 0.24, [-110, -10, 175, 230], (on) => {
    drawStrip(on, tail(ends(left, right)[0]!, 2.3), color, true)
    drawStrip(on, tail(ends(left, right)[1]!, 0.6), color, true)
  })
  lay(ctx, 5, 0.26, [-120, -95, 130, 60], (on) => {
    drawStrip(on, loop(-1, 74, 25, 0.56, left), color)
    drawStrip(on, loop(1, 88, 27, 0.44, right), color)
  })
  lay(ctx, 2, 0.34, [-16, -16, 16, 16], (on) => {
    on.rotate(0.06)
    on.scale(1 + loose * 0.2, 1 + loose * 0.2)
    drawKnot(on, color)
  })
  ctx.restore()
}

/** Ribbon around the parcel. It goes slack when the bow is pulled. */
function band(from: readonly [number, number], to: readonly [number, number], loose: number, seed: number): Row[] {
  const across = to[0] !== from[0]
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40
    const aside = Math.sin(t * 9 + seed) * (0.5 + loose * 6 * Math.sin(t * Math.PI))
    return { x: from[0] + (to[0] - from[0]) * t + (across ? 0 : aside), y: from[1] + (to[1] - from[1]) * t + (across ? aside : 0) }
  })
  return strip(points, (i) => HALF + Math.sin(i * 0.9 + seed) * 0.25)
}

/**
 * A loop of the bow: ribbon that leaves the knot, turns over at the far end and
 * comes back lower. The paper shows through it.
 */
function loop(side: number, long: number, high: number, rise: number, gone: number): Row[] {
  const size = 1 - gone * 0.94
  const points = Array.from({ length: 57 }, (_, i) => {
    const a = (i / 56) * Math.PI
    const x = long * size * Math.sin(a) ** 0.85
    // Fuller above than below, and hanging a little at the end.
    const y = -Math.sin(a * 2) * high * (a < Math.PI / 2 ? 1.12 : 0.8) * (0.35 + 0.65 * size) + 7 * Math.sin(a) ** 3
    return { x: side * (x * Math.cos(rise) + y * Math.sin(rise)), y: y * Math.cos(rise) - x * Math.sin(rise) }
  })
  return strip(points, (i) => {
    const t = i / 56
    const gathered = 0.42 + 0.58 * Math.min(1, Math.sin(t * Math.PI) * 1.7)
    const over = Math.min(1, Math.max(-1, (t - 0.43) * 7))
    return HALF * 1.12 * gathered * Math.sin((over * Math.PI) / 2)
  })
}

/** Where the two loose ends lie, from the knot. They get longer as the loops are pulled through. */
const ends = (left: number, right: number): [number, number][][] => [
  [[0, 2], [-9, 30], [-32, 56], [-30, 92], [-52, 122], [-44, 158 + 40 * left]],
  [[0, 2], [18, 24], [50, 30], [72, 52], [104, 50], [138 - 30 * right, 74 + 60 * right]],
]

/** A loose end, through these points. It turns over on its way. */
function tail(through: [number, number][], seed: number): Row[] {
  const points = rounded(through.map(([x, y]) => ({ x, y })), 12)
  return strip(points, (i) => {
    const t = i / (points.length - 1)
    return HALF * Math.min(1, 0.45 + t * 3) * Math.cos(1.95 * Math.sin(t * 6 + seed) * Math.min(1, t * 2.5) * Math.min(1, (1 - t) * 5))
  })
}

export const halfOf = (style: string) => (style === 'twine' ? 1.9 : HALF)

/** The pieces the ribbon falls apart into once it is loose. */
export function looseRopes(style: string, seed: number): Rope[] {
  const { x, y } = KNOT
  const ropes = [
    makeRope([[x, 0], [x, H]], (t) => [Math.sin(t * 7) * 190, -330 * (1 - t) - 40], seed),
    makeRope([[0, y], [W, y]], (t) => [(t - 0.35) * 380, -260 - Math.sin(t * Math.PI) * 240], seed + 1),
  ]
  if (style !== 'band') {
    const [left, right] = ends(1, 1).map((path) =>
      rounded(path.map(([a, b]) => ({ x: x + a, y: y + b }))).map((p) => [p.x, p.y] as const))
    ropes.push(makeRope(left!, (t) => [-150 - t * 130, -210 + t * 90], seed + 2))
    ropes.push(makeRope(right!, (t) => [110 + t * 100, -240 + t * 100], seed + 3))
  }
  return ropes
}

/** Draws the falling ribbon. It turns over slowly on its way down. */
export function drawRope(ctx: Ctx, rope: Rope, style: string, colorId: string): void {
  const color = pick(RIBBON_COLORS, colorId)
  if (style === 'twine') {
    cord(ctx, () => {
      ctx.beginPath()
      rope.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
    }, color)
    return
  }
  const turning = Math.min(1, rope.age * 2.2)
  const points = rounded(rope.points)
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const box: Box = [Math.min(...xs) - 12, Math.min(...ys) - 12, Math.max(...xs) + 12, Math.max(...ys) + 12]
  const rows = strip(points, (i) => HALF * Math.cos(turning * Math.sin(i * 0.057 + rope.age * 2.6 + rope.sway) * 2.2))
  lay(ctx, 8, 0.2, box, (on) => drawStrip(on, rows, color))
}

let spare: HTMLCanvasElement | undefined
let small: HTMLCanvasElement | undefined

type Box = [left: number, top: number, right: number, bottom: number]

/**
 * Lays ribbon down with one soft shadow under the whole of it. It is drawn on
 * its own first, on a canvas no larger than its box. The shadow is a tiny
 * copy of it, stretched: that looks as soft as a blur and costs far less.
 */
function lay(ctx: Ctx, height: number, dark: number, [x0, y0, x1, y1]: Box, draw: (on: Ctx) => void): void {
  const m = ctx.getTransform()
  const corners = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const
  const xs = corners.map(([x, y]) => m.a * x + m.c * y + m.e)
  const ys = corners.map(([x, y]) => m.b * x + m.d * y + m.f)
  const left = Math.max(0, Math.floor(Math.min(...xs)) - 2)
  const top = Math.max(0, Math.floor(Math.min(...ys)) - 2)
  const w = Math.min(ctx.canvas.width, Math.ceil(Math.max(...xs)) + 2) - left
  const h = Math.min(ctx.canvas.height, Math.ceil(Math.max(...ys)) + 2) - top
  if (w <= 0 || h <= 0) return
  spare ??= document.createElement('canvas')
  if (spare.width < w) spare.width = w
  if (spare.height < h) spare.height = h
  const on = spare.getContext('2d')!
  on.setTransform(1, 0, 0, 1, 0, 0)
  on.clearRect(0, 0, w, h)
  on.setTransform(m.a, m.b, m.c, m.d, m.e - left, m.f - top)
  on.save()
  draw(on)
  on.restore()
  const scale = Math.hypot(m.a, m.b)
  const cell = Math.max(2, height * 0.8 * scale)
  const sw = Math.ceil(w / cell) + 4
  const sh = Math.ceil(h / cell) + 4
  small ??= document.createElement('canvas')
  small.width = sw
  small.height = sh
  const soft = small.getContext('2d')!
  soft.imageSmoothingQuality = 'medium'
  soft.drawImage(spare, 0, 0, w, h, 2, 2, w / cell, h / cell)
  soft.globalCompositeOperation = 'source-in'
  soft.fillStyle = '#7a2c4c'
  soft.fillRect(0, 0, sw, sh)
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.globalAlpha = dark
  ctx.drawImage(small, left - 2 * cell + height * 0.3 * scale, top - 2 * cell + height * 0.7 * scale, sw * cell, sh * cell)
  ctx.globalAlpha = 1
  ctx.drawImage(spare, 0, 0, w, h, left, top, w, h)
  ctx.restore()
}

function drawTwine(ctx: Ctx, c: Color, loose: number): void {
  const { x, y } = KNOT
  const slack = loose * 7
  for (const off of [-2.6, 2.6]) {
    cord(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(0, y + off)
      ctx.bezierCurveTo(W * 0.3, y + off - slack, W * 0.6, y + off + slack, W, y + off * 0.4)
    }, c)
    cord(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(x + off, 0)
      ctx.bezierCurveTo(x + off + slack, H * 0.3, x + off - slack, H * 0.6, x + off * 0.5, H)
    }, c)
  }
  for (const [side, long, high] of [[-1, 54, 34], [1, 66, 26]] as const) {
    const size = 1 - pulled(loose, side) * 0.95
    const down = 74 + (side > 0 ? 24 : 0) + (1 - size) * 40
    cord(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.bezierCurveTo(x + side * 4, y + down * 0.4, x + side * 30, y + down * 0.5, x + side * 20, y + down)
    }, c)
    cord(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.bezierCurveTo(x + side * long * 0.4 * size, y - high * 1.4 * size, x + side * long * 1.3 * size, y - high * size, x + side * long * size, y + 2)
      ctx.bezierCurveTo(x + side * long * 0.75 * size, y + 17 * size, x + side * long * 0.3 * size, y + 9 * size, x, y)
    }, c)
  }
}

function cord(ctx: Ctx, path: () => void, c: Color): void {
  const scale = Math.hypot(ctx.getTransform().a, ctx.getTransform().b)
  ctx.save()
  ctx.lineCap = 'butt'
  ctx.shadowColor = 'rgb(122 44 76 / .3)'
  ctx.shadowBlur = 4 * scale
  ctx.shadowOffsetY = 2 * scale
  path()
  ctx.lineWidth = 3.8
  ctx.strokeStyle = '#e9dcc3'
  ctx.stroke()
  ctx.shadowColor = 'transparent'
  ctx.setLineDash([2.6, 3.4])
  ctx.strokeStyle = c.stripe ?? c.base
  ctx.lineWidth = 3.2
  path()
  ctx.stroke()
  ctx.restore()
}
