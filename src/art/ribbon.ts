import { pick, RIBBON_COLORS } from '../gift/catalog'
import { makeRope, type Rope } from './rope'

type Ctx = CanvasRenderingContext2D

/** Where the ribbon crosses, in parcel units (the parcel is 300 by 400). */
export const KNOT = { x: 150, y: 150 }
const W = 300
const H = 400

const ease = (t: number) => t * t * (3 - 2 * t)
const part = (t: number, from: number, to: number) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))))
/** One loop is pulled through before the other. */
const loop = (loose: number, side: number) => 1 - (side > 0 ? part(loose, 0, 0.72) : part(loose, 0.28, 1)) * 0.96

/**
 * The ribbon while it is on the parcel.
 * @param loose 0 is tied, 1 is when the loops are pulled through
 * @param sheen 0 to 1, where the light runs over the satin
 */
export function drawRibbon(ctx: Ctx, style: string, colorId: string, loose: number, sheen: number): void {
  if (style === 'none') return
  const color = pick(RIBBON_COLORS, colorId)
  ctx.save()
  ctx.shadowColor = 'rgb(20 8 20 / .5)'
  const half = halfOf(style)
  const arms: [number, number][] = [[0, W - KNOT.x], [Math.PI, KNOT.x], [Math.PI / 2, H - KNOT.y], [-Math.PI / 2, KNOT.y]]
  for (const [angle, length] of arms) {
    ctx.save()
    ctx.translate(KNOT.x, KNOT.y)
    ctx.rotate(angle)
    shadow(ctx, 3 + loose * 3)
    // The ribbon goes slack as the knot opens.
    ;(style === 'twine' ? twine : satin)(ctx, length + 0.5, half, color, sheen, loose * 5)
    ctx.restore()
  }
  if (style === 'band') {
    ctx.save()
    ctx.translate(KNOT.x, KNOT.y)
    shadow(ctx, 3)
    ctx.fillStyle = across(ctx, color, 13)
    round(ctx, -14, -13, 28, 26, 3)
    ctx.restore()
  }
  if (style === 'bow') bow(ctx, color, loose)
  if (style === 'twine') twineBow(ctx, color, loose)
  ctx.restore()
}

export const halfOf = (style: string) => (style === 'twine' ? 2.6 : 11.5)

/** The pieces the ribbon falls apart into once it is loose. */
export function looseRopes(style: string, seed: number): Rope[] {
  const { x, y } = KNOT
  const ropes = [
    makeRope([x, 0], [x, H], (t) => [Math.sin(t * 7) * 190, -330 * (1 - t) - 40], seed),
    makeRope([0, y], [W, y], (t) => [(t - 0.35) * 380, -260 - Math.sin(t * Math.PI) * 240], seed + 1),
  ]
  if (style !== 'band') {
    ropes.push(makeRope([x, y], [x - 48, y + 128], (t) => [-150 - t * 130, -210 + t * 90], seed + 2))
    ropes.push(makeRope([x, y], [x + 50, y + 122], (t) => [170 + t * 120, -260 + t * 100], seed + 3))
  }
  return ropes
}

/** Draws a falling ribbon. It twists, so its width and its light change along the way. */
export function drawRope(ctx: Ctx, rope: Rope, style: string, colorId: string): void {
  const c = pick(RIBBON_COLORS, colorId)
  const points = rope.points
  if (style === 'twine') {
    ctx.save()
    ctx.shadowColor = 'rgb(20 8 20 / .4)'
    shadow(ctx, 6)
    ctx.lineJoin = 'round'
    rope_(ctx, () => {
      ctx.beginPath()
      points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
    }, halfOf(style), c)
    ctx.restore()
    return
  }
  const half = halfOf(style)
  const turned = Math.min(1, rope.age * 2.2)
  const edge = points.map((p, i) => {
    const a = points[Math.max(0, i - 1)]!
    const b = points[Math.min(points.length - 1, i + 1)]!
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const face = Math.cos(turned * Math.sin(i * 0.17 + rope.age * 2.6 + rope.sway) * 1.5)
    const wide = half * (0.22 + 0.78 * Math.abs(face))
    return { x: p.x, y: p.y, nx: (-(b.y - a.y) / length) * wide, ny: ((b.x - a.x) / length) * wide, face, wide }
  })
  ctx.save()
  ctx.beginPath()
  edge.forEach((e, i) => (i ? ctx.lineTo(e.x + e.nx, e.y + e.ny) : ctx.moveTo(e.x + e.nx, e.y + e.ny)))
  edge.toReversed().forEach((e) => ctx.lineTo(e.x - e.nx, e.y - e.ny))
  ctx.closePath()
  ctx.shadowColor = 'rgb(20 8 20 / .4)'
  shadow(ctx, 9)
  ctx.fillStyle = c.base
  ctx.fill()
  noShadow(ctx)
  for (let i = 1; i < edge.length; i++) {
    const a = edge[i - 1]!
    const b = edge[i]!
    const g = ctx.createLinearGradient(a.x + a.nx, a.y + a.ny, a.x - a.nx, a.y - a.ny)
    const shine = Math.abs(a.face)
    if (a.face > 0) {
      g.addColorStop(0, c.dark)
      g.addColorStop(0.2, c.base)
      g.addColorStop(0.25 + shine * 0.3, c.light)
      g.addColorStop(0.75, c.base)
      g.addColorStop(1, c.dark)
    } else {
      g.addColorStop(0, c.dark)
      g.addColorStop(0.5, c.base)
      g.addColorStop(1, c.dark)
    }
    ctx.fillStyle = ctx.strokeStyle = g
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.moveTo(a.x + a.nx, a.y + a.ny)
    ctx.lineTo(b.x + b.nx, b.y + b.ny)
    ctx.lineTo(b.x - b.nx, b.y - b.ny)
    ctx.lineTo(a.x - a.nx, a.y - a.ny)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}

type Color = ReturnType<typeof pick<(typeof RIBBON_COLORS)[number]>>

function across(ctx: Ctx, c: Color, half: number) {
  const g = ctx.createLinearGradient(0, -half, 0, half)
  g.addColorStop(0, c.dark)
  g.addColorStop(0.16, c.base)
  g.addColorStop(0.4, c.light)
  g.addColorStop(0.56, c.base)
  g.addColorStop(0.86, c.base)
  g.addColorStop(1, c.dark)
  return g
}

function satin(ctx: Ctx, length: number, half: number, c: Color, sheen: number, wave: number) {
  ctx.beginPath()
  ctx.moveTo(0, -half)
  ctx.bezierCurveTo(length * 0.3, -half - wave, length * 0.6, -half + wave, length, -half)
  ctx.lineTo(length, half)
  ctx.bezierCurveTo(length * 0.6, half + wave, length * 0.3, half - wave, 0, half)
  ctx.closePath()
  ctx.fillStyle = across(ctx, c, half)
  ctx.fill()
  noShadow(ctx)
  const at = -60 + sheen * (length + 120)
  const g = ctx.createLinearGradient(at - 45, 0, at + 45, 0)
  g.addColorStop(0, 'rgb(255 255 255 / 0)')
  g.addColorStop(0.5, 'rgb(255 255 255 / .42)')
  g.addColorStop(1, 'rgb(255 255 255 / 0)')
  ctx.fillStyle = g
  ctx.fill()
  // Fine threads, and a stitched edge on both sides.
  ctx.strokeStyle = c.dark
  ctx.globalAlpha *= 0.35
  ctx.lineWidth = 0.7
  for (const y of [-half + 1.8, half - 1.8]) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.bezierCurveTo(length * 0.3, y - wave, length * 0.6, y + wave, length, y)
    ctx.stroke()
  }
}

function twine(ctx: Ctx, length: number, half: number, c: Color, _sheen: number, wave: number) {
  const path = () => {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(length * 0.3, -wave, length * 0.6, wave, length, 0)
  }
  rope_(ctx, path, half, c)
}

function rope_(ctx: Ctx, path: () => void, half: number, c: Color) {
  ctx.lineCap = 'butt'
  path()
  ctx.lineWidth = half * 2
  ctx.strokeStyle = '#efe0c2'
  ctx.stroke()
  noShadow(ctx)
  ctx.setLineDash([3.4, 3.8])
  ctx.strokeStyle = c.base
  ctx.lineWidth = half * 1.7
  path()
  ctx.stroke()
  ctx.setLineDash([])
}

function bow(ctx: Ctx, c: Color, loose: number) {
  ctx.save()
  ctx.translate(KNOT.x, KNOT.y)
  for (const side of [-1, 1]) {
    // Tails grow while the loops are pulled through.
    ctx.save()
    ctx.scale(side, 1)
    const reach = 1 + (1 - loop(loose, side)) * 0.55
    shadow(ctx, 5)
    ctx.beginPath()
    ctx.moveTo(-3, 4)
    ctx.bezierCurveTo(12, 26, 6, 48 * reach, 27, 86 * reach)
    ctx.lineTo(37, 74 * reach)
    ctx.lineTo(52, 79 * reach)
    ctx.bezierCurveTo(30, 50 * reach, 34, 24, 14, 0)
    ctx.closePath()
    const tail = ctx.createLinearGradient(0, 30, 46, 14)
    stops(tail, c)
    ctx.fillStyle = tail
    ctx.fill()
    ctx.restore()
  }
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side * loop(loose, side), 0.35 + 0.65 * loop(loose, side))
    shadow(ctx, 6)
    // The loop, then the dark inside of it.
    ctx.beginPath()
    ctx.moveTo(4, -5)
    ctx.bezierCurveTo(26, -48, 84, -58, 93, -22)
    ctx.bezierCurveTo(101, 12, 48, 33, 4, 7)
    ctx.closePath()
    const satinLoop = ctx.createLinearGradient(20, -46, 58, 22)
    stops(satinLoop, c)
    ctx.fillStyle = satinLoop
    ctx.fill()
    noShadow(ctx)
    ctx.beginPath()
    ctx.moveTo(14, -2)
    ctx.bezierCurveTo(34, -27, 74, -34, 79, -17)
    ctx.bezierCurveTo(82, 0, 44, 13, 14, 1)
    ctx.closePath()
    const inner = ctx.createLinearGradient(14, 0, 80, -16)
    inner.addColorStop(0, c.dark)
    inner.addColorStop(0.7, c.dark)
    inner.addColorStop(1, c.base)
    ctx.fillStyle = inner
    ctx.fill()
    ctx.strokeStyle = c.dark
    ctx.globalAlpha *= 0.4
    ctx.lineWidth = 0.9
    for (const k of [0, 1, 2]) {
      ctx.beginPath()
      ctx.moveTo(7, -5 + k * 5)
      ctx.quadraticCurveTo(22, -17 + k * 12, 33 + k * 4, -25 + k * 18)
      ctx.stroke()
    }
    ctx.restore()
  }
  if (loose < 0.95) {
    ctx.scale(1 - loose * 0.5, 1 - loose * 0.5)
    shadow(ctx, 4)
    ctx.fillStyle = across(ctx, c, 14)
    round(ctx, -13, -14, 26, 28, 8)
  }
  ctx.restore()
}

function twineBow(ctx: Ctx, c: Color, loose: number) {
  ctx.save()
  ctx.translate(KNOT.x, KNOT.y)
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    shadow(ctx, 3)
    rope_(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(6, 24, 26, 30, 24, 62 * (1 + loose))
    }, 2.4, c)
    ctx.scale(loop(loose, side), 0.35 + 0.65 * loop(loose, side))
    shadow(ctx, 3)
    rope_(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(24, -52, 82, -40, 66, -8)
      ctx.bezierCurveTo(56, 12, 20, 10, 0, 0)
    }, 2.4, c)
    ctx.restore()
  }
  ctx.restore()
}

function stops(g: CanvasGradient, c: Color) {
  g.addColorStop(0, c.dark)
  g.addColorStop(0.2, c.base)
  g.addColorStop(0.42, c.light)
  g.addColorStop(0.6, c.base)
  g.addColorStop(1, c.dark)
}

function round(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
  ctx.fill()
}

/** Canvas shadows ignore the scale of the drawing, so it is applied here. */
function shadow(ctx: Ctx, blur: number) {
  const scale = Math.hypot(ctx.getTransform().a, ctx.getTransform().b)
  ctx.shadowBlur = blur * scale
  ctx.shadowOffsetY = blur * 0.5 * scale
}

function noShadow(ctx: Ctx) {
  ctx.shadowBlur = 0
  ctx.shadowOffsetY = 0
}
