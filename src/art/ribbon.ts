import { pick, RIBBON_COLORS } from '../gift/catalog'
import { makeRope, type Rope } from './rope'
import { bandCloth, drawCloth, knotCloth, loopCloth, strandCloth, tailCloth, type Cloth } from './satin'

type Ctx = CanvasRenderingContext2D
type Color = (typeof RIBBON_COLORS)[number]

/** Where the ribbon crosses, in parcel units (the parcel is 300 by 400). Off the middle, as people tie it. */
export const KNOT = { x: 116, y: 138 }
const W = 300
const H = 400
const HALF = 9

const ease = (t: number) => t * t * (3 - 2 * t)
const part = (t: number, from: number, to: number) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))))
/** One loop is pulled through before the other. */
const pulled = (loose: number, side: number) => (side > 0 ? part(loose, 0, 0.72) : part(loose, 0.28, 1))

/**
 * The ribbon while it is on the parcel.
 * @param loose 0 is tied, 1 is when the loops are pulled through
 * @param sheen 0 to 1, where a band of light runs over the satin
 */
export function drawRibbon(ctx: Ctx, style: string, colorId: string, loose: number, sheen: number): void {
  if (style === 'none') return
  const color = pick(RIBBON_COLORS, colorId)
  if (style === 'twine') return drawTwine(ctx, color, loose)
  const glint = sheen > 0 ? -60 + sheen * 520 : undefined
  const { x, y } = KNOT
  lay(ctx, 2.5, 0.34, [bandCloth([0, y], [W, y], HALF, loose, 1)], color, glint)
  lay(ctx, 3, 0.36, [bandCloth([x, 0], [x, H], HALF, loose, 4)], color, glint)
  if (style !== 'bow') return
  const parts: [number, Cloth[]][] = [
    [6, [tailCloth(-1, 118 + 46 * pulled(loose, -1), HALF, 30, 2.1), tailCloth(1, 150 + 40 * pulled(loose, 1), HALF, 46, 0.6)]],
    [8, [loopCloth(-1, 66, 15.5, -0.2, pulled(loose, -1), 0.8), loopCloth(1, 74, 16.5, -0.07, pulled(loose, 1), 2.6)]],
    [3, [knotCloth(loose)]],
  ]
  ctx.save()
  ctx.translate(x, y)
  for (const [height, cloths] of parts) lay(ctx, height, 0.4, cloths, color, glint && glint - x - y * 0.35)
  ctx.restore()
}

export const halfOf = (style: string) => (style === 'twine' ? 1.9 : HALF)

/** The pieces the ribbon falls apart into once it is loose. */
export function looseRopes(style: string, seed: number): Rope[] {
  const { x, y } = KNOT
  const ropes = [
    makeRope([x, 0], [x, H], (t) => [Math.sin(t * 7) * 190, -330 * (1 - t) - 40], seed),
    makeRope([0, y], [W, y], (t) => [(t - 0.35) * 380, -260 - Math.sin(t * Math.PI) * 240], seed + 1),
  ]
  if (style !== 'band') {
    ropes.push(makeRope([x, y], [x - 34, y + 164], (t) => [-150 - t * 130, -210 + t * 90], seed + 2))
    ropes.push(makeRope([x, y], [x + 50, y + 190], (t) => [170 + t * 120, -260 + t * 100], seed + 3))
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
  const cloth = strandCloth(rope.points, HALF, (i) => turning * Math.sin(i * 0.17 + rope.age * 2.6 + rope.sway) * 1.35)
  lay(ctx, 10, 0.26, [cloth], color)
}

let spare: HTMLCanvasElement | undefined
let small: HTMLCanvasElement | undefined

/**
 * Lays cloth down with one soft shadow under the whole of it. It is drawn on
 * its own first, on a canvas no larger than the cloth. The shadow is a tiny
 * copy of it, stretched: that looks as soft as a blur and costs far less.
 */
function lay(ctx: Ctx, height: number, dark: number, cloths: Cloth[], color: Color, glint?: number): void {
  const m = ctx.getTransform()
  const points = cloths.flat(2)
  const xs = points.map(([x, y]) => m.a * x + m.c * y + m.e)
  const ys = points.map(([x, y]) => m.b * x + m.d * y + m.f)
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
  for (const cloth of cloths) drawCloth(on, cloth, color, glint)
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
  ctx.strokeStyle = c.base
  ctx.lineWidth = 3.2
  path()
  ctx.stroke()
  ctx.restore()
}
