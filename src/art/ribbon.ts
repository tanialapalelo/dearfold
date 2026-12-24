import { pick, RIBBON_COLORS } from '../gift/catalog'

type Ctx = CanvasRenderingContext2D

/** Where the ribbon crosses, in parcel units (the parcel is 300 by 400). */
export const KNOT = { x: 150, y: 150 }
const W = 300
const H = 400

const ease = (t: number) => t * t * (3 - 2 * t)
const part = (t: number, from: number, to: number) => ease(Math.min(1, Math.max(0, (t - from) / (to - from))))

/**
 * @param t     0 is tied, 1 is gone
 * @param sheen 0 to 1, where the light runs over the satin
 */
export function drawRibbon(ctx: Ctx, style: string, colorId: string, t: number, sheen: number): void {
  if (style === 'none' || t >= 1) return
  const color = pick(RIBBON_COLORS, colorId)
  const loose = part(t, 0, 0.5)
  const slide = part(t, 0.32, 1)
  ctx.save()
  ctx.globalAlpha = 1 - part(t, 0.78, 1)
  ctx.shadowColor = 'rgb(20 8 20 / .5)'

  const half = style === 'twine' ? 2.6 : 11.5
  const paint = style === 'twine' ? twine : satin
  // Four arms leave from the knot, each sliding off its own way.
  const arms: [number, number, number][] = [
    [0, W - KNOT.x, 0.05], [Math.PI, KNOT.x, -0.07], [Math.PI / 2, H - KNOT.y, 0.06], [-Math.PI / 2, KNOT.y, -0.05],
  ]
  for (const [angle, length, bend] of arms) {
    ctx.save()
    ctx.translate(KNOT.x, KNOT.y)
    ctx.rotate(angle + slide * bend * 4)
    ctx.translate(slide * 330, Math.sin(slide * Math.PI) * 26 * Math.sign(bend))
    shadow(ctx, 3 + slide * 9)
    paint(ctx, length + 0.5, half, color, sheen, slide * 14)
    ctx.restore()
  }

  if (style === 'band' && slide < 0.02) {
    ctx.save()
    ctx.translate(KNOT.x, KNOT.y)
    shadow(ctx, 3)
    ctx.fillStyle = across(ctx, color, 13)
    round(ctx, -14, -13, 28, 26, 3)
    ctx.restore()
  }
  if (style === 'bow') bow(ctx, color, loose, slide)
  if (style === 'twine') twineBow(ctx, color, loose, slide)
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
  rope(ctx, path, half, c)
}

function rope(ctx: Ctx, path: () => void, half: number, c: Color) {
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

function bow(ctx: Ctx, c: Color, loose: number, slide: number) {
  if (slide >= 1) return
  ctx.save()
  ctx.translate(KNOT.x, KNOT.y + slide * 260)
  ctx.rotate(slide * 0.5)
  ctx.globalAlpha *= 1 - part(slide, 0.5, 1)
  const size = 1 - loose * 0.93
  for (const side of [-1, 1]) {
    // Tails grow while the loops are pulled through.
    ctx.save()
    ctx.scale(side, 1)
    const reach = 1 + loose * 0.75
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
    ctx.scale(side * size, size)
    shadow(ctx, 6)
    // The loop, then the dark inside of it.
    ctx.beginPath()
    ctx.moveTo(4, -5)
    ctx.bezierCurveTo(26, -48, 84, -58, 93, -22)
    ctx.bezierCurveTo(101, 12, 48, 33, 4, 7)
    ctx.closePath()
    const loop = ctx.createLinearGradient(20, -46, 58, 22)
    stops(loop, c)
    ctx.fillStyle = loop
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

function twineBow(ctx: Ctx, c: Color, loose: number, slide: number) {
  if (slide >= 1) return
  ctx.save()
  ctx.translate(KNOT.x, KNOT.y + slide * 260)
  ctx.globalAlpha *= 1 - part(slide, 0.5, 1)
  const size = 1 - loose * 0.93
  for (const side of [-1, 1]) {
    ctx.save()
    ctx.scale(side, 1)
    shadow(ctx, 3)
    rope(ctx, () => {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(6, 24, 26, 30, 24, 62 * (1 + loose))
    }, 2.4, c)
    ctx.scale(size, size)
    shadow(ctx, 3)
    rope(ctx, () => {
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
