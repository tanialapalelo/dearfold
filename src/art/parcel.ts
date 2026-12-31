import { pick, RIBBONS, TAPES } from '../gift/catalog'
import type { Gift } from '../gift/types'
import { agePaper, paintInside, paintPaper, star } from './papers'
import { contains, cutPieces, type Point } from './pieces'
import { randomFrom, seedOf } from './random'
import { drawRibbon, drawRope, looseRopes } from './ribbon'
import { moveRope, type Rope } from './rope'
import { CURL, FLAT, foldAt, makeStrip, onPaper, STRIP, stripOutline, type Strip } from './strip'

/** The parcel is drawn in these units and scaled to the size it has on screen. */
export const PARCEL = { width: 300, height: 400 } as const
const { width: W, height: H } = PARCEL
const LOOSEN_SECONDS = 0.62
/** When this much is gone, the rest falls by itself. */
const ENOUGH = 0.58
/** Points spread over the paper, to know how much of it is left. */
const DOTS: Point[] = Array.from({ length: 300 }, (_, i) => [(i % 15) * 20 + 10, Math.floor(i / 15) * 20 + 10])

type Wrapping = Pick<Gift, 'paper' | 'ribbon' | 'ribbonColor' | 'tape' | 'inside'>

export interface Place {
  x: number
  y: number
  width: number
}

interface Events {
  untied?: () => void
  /** Paper is tearing. Called again and again while it goes on. */
  tearing?: () => void
  opened?: () => void
  /** The parcel moved by itself, to be noticed. */
  nudged?: () => void
}

/** A strip that is being pulled off and still holds on to the paper. */
interface Peel {
  strip: Strip
  start: Point
  angle: number
  /** How far the loose end is pulled, and where it is going. */
  pulled: number
  target: number
  /** The loose end follows the finger sideways a little. */
  lean: number
  leanTo: number
  /** Pulled by itself, after a tap. */
  alone: boolean
  speed: number
  heard: number
  erased: number
  front: HTMLCanvasElement
  back: HTMLCanvasElement
  dark: HTMLCanvasElement
}

interface Scrap {
  front: HTMLCanvasElement
  back: HTMLCanvasElement
  dark: HTMLCanvasElement
  /** Half the size of the pictures, in parcel units. */
  hw: number
  hh: number
  x: number
  y: number
  vx: number
  vy: number
  turn: number
  spin: number
  /** 0 is the printed side up, half a turn is the inside up. */
  flip: number
  flipSpeed: number
  sway: number
  age: number
  wait: number
}

/** A wrapped parcel on a canvas: draws it, unties it and tears it. */
export class Parcel {
  private readonly ctx: CanvasRenderingContext2D
  private readonly seed: number
  private readonly random: () => number
  private gone = new Set<number>()
  private peels: Peel[] = []
  private held: Peel | undefined
  private grabbed: Point | undefined
  /** Where the finger came down, also when there is no paper. */
  private touched: Point | undefined
  private scraps: Scrap[] = []
  private ropes: Rope[] = []
  /** Every strip that came off, to draw the holes again after a resize. */
  private holes: { strip: Strip; start: Point; angle: number; end: number; seed: number }[] = []
  private place: Place = { x: 0, y: 0, width: 0 }
  private dpr = 1
  private printed!: HTMLCanvasElement
  private inside!: HTMLCanvasElement
  /** The paper that is left. */
  private paper!: HTMLCanvasElement
  private shade!: HTMLCanvasElement
  private shadeOld = true
  private loose = 0
  private looseFor = 0
  private nudge = 0
  private frame = 0
  private last = 0
  private collapsed = false
  private collapsedFor = 0
  private done = false
  private readonly gift: Wrapping
  tied: boolean

  constructor(
    private readonly canvas: HTMLCanvasElement,
    gift: Wrapping,
    private readonly events: Events = {},
    private readonly calm = false,
  ) {
    this.ctx = canvas.getContext('2d')!
    // An ID this version does not know becomes the default here, once for everything that is drawn.
    this.gift = { ...gift, ribbon: pick(RIBBONS, gift.ribbon).id, tape: pick(TAPES, gift.tape).id }
    this.seed = seedOf(JSON.stringify([gift.paper, gift.ribbon, gift.ribbonColor, gift.tape, gift.inside]))
    this.random = randomFrom(this.seed + 5)
    this.tied = gift.ribbon !== 'none'
    if (!this.tied) {
      this.loose = 1
      this.looseFor = 1
    }
  }

  /** Sets the size of the canvas and where the parcel is on it, in CSS pixels. */
  layout(width: number, height: number, place: Place): void {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.canvas.width = Math.round(width * this.dpr)
    this.canvas.height = Math.round(height * this.dpr)
    this.place = place
    this.printed = this.sheet((ctx) => {
      paintPaper(ctx, this.gift.paper, W, H)
      agePaper(ctx, W, H, 31)
      drawTape(ctx, this.gift.tape)
    })
    this.inside = this.sheet((ctx) => paintInside(ctx, this.gift.inside, W, H))
    this.paper = this.sheet((ctx) => ctx.drawImage(this.printed, 0, 0, W, H))
    this.held = undefined
    this.peels = []
    for (const hole of this.holes) this.erase(hole.strip, hole.start, hole.angle, 0, hole.end, hole.seed)
    this.shadeOld = true
    this.start()
  }

  /** A small shake, as if something wants to get out. */
  stir(): void {
    if (this.calm || !this.tied || this.nudge > 0) return
    this.nudge = 0.001
    this.events.nudged?.()
    this.start()
  }

  untie(): void {
    if (!this.tied) return
    this.tied = false
    this.loose = this.gift.ribbon === 'band' ? 0.7 : 0.0001
    this.events.untied?.()
    this.start()
  }

  get canTear(): boolean {
    return !this.tied && this.looseFor > (this.calm ? 0 : 0.22) && !this.collapsed
  }

  /** The finger takes hold of the paper. Points are CSS pixels of the canvas. */
  grab(x: number, y: number): void {
    if (!this.canTear || this.held) return
    const point = this.toPaper(x, y)
    this.touched = point
    this.grabbed = this.isPaper(point) ? point : undefined
  }

  /** The finger moves while it is down. */
  pull(x: number, y: number): void {
    if (!this.canTear) return
    const [px, py] = this.toPaper(x, y)
    if (!this.held) {
      if (!this.grabbed) return this.grab(x, y)
      const dx = px - this.grabbed[0]
      const dy = py - this.grabbed[1]
      if (Math.hypot(dx, dy) < 5) return
      this.held = this.peel(this.grabbed, Math.atan2(dy, dx), false)
      this.grabbed = this.touched = undefined
    }
    const peel = this.held
    const dx = px - peel.start[0]
    const dy = py - peel.start[1]
    const along = dx * Math.cos(peel.angle) + dy * Math.sin(peel.angle)
    const aside = -dx * Math.sin(peel.angle) + dy * Math.cos(peel.angle)
    peel.target = Math.max(peel.target, along)
    peel.leanTo = Math.max(-0.5, Math.min(0.5, aside / Math.max(60, along)))
    if (foldAt(peel.target) >= STRIP.length || Math.abs(aside) > 72) {
      // It gives way, and the finger takes the next strip from here.
      this.letGo()
      this.grab(x, y)
    }
    this.start()
  }

  /** The finger lets go. After a tap the paper tears by itself. */
  letGo(): void {
    const from = this.grabbed ?? (this.touched && this.nearestPaper(this.touched))
    const peel = this.held ?? (from && this.peel(from, this.aim(from), true))
    this.held = this.grabbed = this.touched = undefined
    if (!peel) return
    peel.alone = true
    peel.target = Math.max(peel.target + 24, 130 + this.random() * 90)
    this.start()
  }

  /** Tears a strip from where most paper is left. */
  tearNext(): void {
    if (!this.canTear) return
    const left = DOTS.filter((_, i) => !this.gone.has(i))
    if (!left.length) return
    const point = left[Math.floor(this.random() * this.random() * left.length)]!
    this.grabbed = point
    this.letGo()
  }

  destroy(): void {
    cancelAnimationFrame(this.frame)
    this.frame = -1
  }

  private get scale(): number {
    return this.place.width / W
  }

  private toPaper(x: number, y: number): Point {
    return [(x - this.place.x) / this.scale, (y - this.place.y) / this.scale]
  }

  private isPaper([x, y]: Point): boolean {
    if (x < 0 || y < 0 || x >= W || y >= H) return false
    const s = this.scale * this.dpr
    return this.paper.getContext('2d')!.getImageData(Math.floor(x * s), Math.floor(y * s), 1, 1).data[3]! > 128
  }

  /** A tap beside the paper that is left takes hold of its edge. */
  private nearestPaper([x, y]: Point): Point | undefined {
    const away = ([a, b]: Point) => Math.hypot(a - x, b - y)
    return DOTS.filter((_, i) => !this.gone.has(i)).sort((a, b) => away(a) - away(b)).find((dot) => away(dot) < 110 && this.isPaper(dot))
  }

  /** From this point, to where most paper is left. */
  private aim(start: Point): number {
    const first = this.random() * Math.PI * 2
    let best = first
    let most = -1
    for (let i = 0; i < 12; i++) {
      const angle = first + (i * Math.PI) / 6
      const reach = [[0, -40], [120, -48], [120, 48], [0, 40]].map(([a, b]) => onPaper([a!, b!], start, angle))
      const found = DOTS.filter(([x, y], dot) => !this.gone.has(dot) && contains(reach, x, y)).length
      if (found > most) {
        most = found
        best = angle
      }
    }
    return best
  }

  private peel(start: Point, angle: number, alone: boolean): Peel {
    const s = this.scale * this.dpr
    const strip = makeStrip(Math.floor(this.random() * 1e6) + 1)
    const { length, half } = STRIP
    const picture = (draw: (ctx: CanvasRenderingContext2D) => void) => {
      const canvas = makeCanvas(length * s, half * 2 * s)
      const ctx = canvas.getContext('2d')!
      ctx.scale(s, s)
      ctx.translate(0, half)
      draw(ctx)
      return canvas
    }
    const edges = (ctx: CanvasRenderingContext2D) => {
      ctx.globalCompositeOperation = 'source-atop'
      ctx.strokeStyle = '#fbf7ee'
      ctx.lineWidth = 6
      for (const side of strip.sides) strokeLine(ctx, side)
    }
    const front = picture((ctx) => {
      trace(ctx, stripOutline(strip, length))
      ctx.clip()
      ctx.save()
      ctx.rotate(-angle)
      ctx.translate(-start[0], -start[1])
      ctx.drawImage(this.paper, 0, 0, W, H)
      ctx.restore()
      edges(ctx)
    })
    const back = picture((ctx) => {
      ctx.save()
      // Seen from behind, and turned so that the words can be read.
      ctx.translate(length / 2, 0)
      ctx.scale(-1, 1)
      ctx.rotate(-angle + (this.random() - 0.5) * 0.5)
      ctx.drawImage(this.inside, -W / 2, -H / 2, W, H)
      ctx.restore()
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(front, 0, -half, length, half * 2)
      edges(ctx)
    })
    const dark = picture((ctx) => {
      ctx.drawImage(front, 0, -half, length, half * 2)
      ctx.globalCompositeOperation = 'source-in'
      ctx.fillStyle = '#7d3f52'
      ctx.fillRect(0, -half, length, half * 2)
    })
    const peel: Peel = {
      strip, start, angle, front, back, dark, alone,
      pulled: 0, target: 0, lean: 0, leanTo: 0, speed: 0, heard: 0, erased: 0,
    }
    this.peels.push(peel)
    return peel
  }

  /** Takes a part of a strip out of the paper and leaves torn white edges. */
  private erase(strip: Strip, start: Point, angle: number, from: number, to: number, end?: number): void {
    const ctx = this.paper.getContext('2d')!
    const s = this.scale * this.dpr
    const outline = stripOutline(strip, to, end === undefined ? undefined : randomFrom(end))
    ctx.save()
    ctx.setTransform(s, 0, 0, s, 0, 0)
    ctx.translate(start[0], start[1])
    ctx.rotate(angle)
    ctx.lineJoin = 'round'
    ctx.globalCompositeOperation = 'destination-out'
    trace(ctx, outline)
    ctx.fill()
    ctx.globalCompositeOperation = 'source-atop'
    const lines = strip.sides.map((side) => side.filter(([x]) => x >= from - 9 && x <= to))
    if (end !== undefined) lines.push(outline.filter(([x]) => x > to - 5))
    for (const line of lines) {
      if (line.length < 2) continue
      const random = randomFrom(Math.round(line[0]![0] * 7) + 3)
      const frayed = line.map(([x, y]): Point => [x, y + (random() - 0.5) * 3])
      ctx.strokeStyle = 'rgb(60 40 40 / .22)'
      ctx.lineWidth = 10
      strokeLine(ctx, frayed)
      ctx.strokeStyle = '#fbf7ee'
      ctx.lineWidth = 7.5
      strokeLine(ctx, frayed)
    }
    ctx.restore()
    this.shadeOld = true
  }

  private movePeel(peel: Peel, dt: number): boolean {
    const before = peel.pulled
    const quick = this.calm ? 1 : 1 - Math.exp(-dt * (peel.alone ? 9 : 26))
    peel.pulled += (peel.target - peel.pulled) * quick
    peel.lean += (peel.leanTo - peel.lean) * quick
    peel.speed = (peel.pulled - before) / Math.max(dt, 0.001)
    const fold = foldAt(peel.pulled)
    if (fold - peel.erased > 1.5) {
      this.erase(peel.strip, peel.start, peel.angle, peel.erased, fold)
      peel.erased = fold
    }
    if (fold - peel.heard > 20) {
      peel.heard = fold
      this.events.tearing?.()
    }
    if (!peel.alone || (peel.target - peel.pulled > 7 && fold < STRIP.length)) return true
    this.tearOff(peel, fold)
    return false
  }

  private tearOff(peel: Peel, fold: number): void {
    const { strip, start, angle } = peel
    const seed = Math.floor(this.random() * 1e6) + 1
    this.erase(strip, start, angle, 0, fold, seed)
    this.holes.push({ strip, start, angle, end: fold, seed })
    const outline = stripOutline(strip, fold).map((p) => onPaper(p, start, angle))
    DOTS.forEach(([x, y], i) => {
      if (contains(outline, x, y)) this.gone.add(i)
    })
    const s = this.scale * this.dpr
    const side = (picture: HTMLCanvasElement, mirrored: boolean) => {
      const canvas = makeCanvas(fold * s, STRIP.half * 2 * s)
      const ctx = canvas.getContext('2d')!
      ctx.scale(s, s)
      if (mirrored) {
        ctx.translate(fold, 0)
        ctx.scale(-1, 1)
      }
      ctx.translate(0, STRIP.half)
      trace(ctx, stripOutline(strip, fold, randomFrom(seed)))
      ctx.clip()
      ctx.drawImage(picture, 0, -STRIP.half, STRIP.length, STRIP.half * 2)
      return canvas
    }
    const [x, y] = onPaper([fold * (1 + FLAT / 2), 0], start, angle + peel.lean * 0.4)
    const fling = Math.min(420, Math.max(90, peel.speed * 0.55))
    this.scraps.push({
      front: side(peel.front, false),
      back: side(peel.back, true),
      dark: side(peel.dark, true),
      hw: fold / 2,
      hh: STRIP.half,
      x, y,
      vx: Math.cos(angle) * fling + (this.random() - 0.5) * 60,
      vy: Math.sin(angle) * fling - 90 - this.random() * 90,
      turn: angle + peel.lean * 0.6,
      spin: (this.random() - 0.5) * 2.6 + peel.lean * 2,
      flip: Math.PI,
      flipSpeed: (this.random() - 0.5) * 5,
      sway: this.random() * 6,
      age: 0,
      wait: 0,
    })
    if (this.gone.size >= DOTS.length * ENOUGH) this.collapse()
  }

  /** What is left loses its hold and comes down in a few big pieces. */
  private collapse(): void {
    if (this.collapsed) return
    this.collapsed = true
    this.held = undefined
    cutPieces(W, H, 3, 4, this.seed).forEach((piece, i) => {
      const xs = piece.outline.map((p) => p[0])
      const ys = piece.outline.map((p) => p[1])
      const x = Math.min(...xs)
      const y = Math.min(...ys)
      const w = Math.max(...xs) - x
      const h = Math.max(...ys) - y
      const s = this.scale * this.dpr
      const side = (picture: HTMLCanvasElement | null, mirrored: boolean) => {
        const canvas = makeCanvas(w * s, h * s)
        const ctx = canvas.getContext('2d')!
        ctx.scale(s, s)
        if (mirrored) {
          ctx.translate(w, 0)
          ctx.scale(-1, 1)
        }
        ctx.translate(-x, -y)
        trace(ctx, piece.outline)
        ctx.clip()
        ctx.drawImage(this.paper, 0, 0, W, H)
        ctx.globalCompositeOperation = 'source-atop'
        if (picture) {
          ctx.translate(W / 2, 0)
          ctx.scale(-1, 1)
          ctx.drawImage(picture, -W / 2, 0, W, H)
        } else if (mirrored) {
          ctx.fillStyle = '#7d3f52'
          ctx.fillRect(0, 0, W, H)
        }
        return canvas
      }
      this.scraps.push({
        front: side(null, false),
        back: side(this.inside, true),
        dark: side(null, true),
        hw: w / 2,
        hh: h / 2,
        x: x + w / 2,
        y: y + h / 2,
        vx: (x + w / 2 - W / 2) * 0.8,
        vy: -40 - this.random() * 80,
        turn: 0,
        spin: (this.random() - 0.5) * 2.4,
        flip: 0,
        flipSpeed: (this.random() - 0.5) * 9,
        sway: this.random() * 6,
        age: 0,
        wait: 0.03 * i,
      })
    })
    for (const peel of this.peels) peel.alone = true
    this.paper.getContext('2d')!.clearRect(0, 0, this.paper.width, this.paper.height)
    this.shadeOld = true
    this.events.tearing?.()
  }

  private sheet(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const s = this.scale * this.dpr
    const canvas = makeCanvas(W * s, H * s)
    // Read back when a finger touches the paper.
    const ctx = canvas.getContext('2d')!
    ctx.scale(s, s)
    draw(ctx)
    return canvas
  }

  private start(): void {
    if (this.frame !== 0) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.step)
  }

  private readonly step = (now: number) => {
    const dt = Math.min(0.04, (now - this.last) / 1000)
    this.last = now
    if (!this.tied) this.fallApart(dt)
    if (this.nudge > 0) this.nudge = this.nudge >= 1 ? 0 : Math.min(1, this.nudge + dt / 0.9)
    this.peels = this.peels.filter((peel) => !this.collapsed && this.movePeel(peel, dt))
    this.scraps = this.scraps.filter((scrap) => this.moveScrap(scrap, dt))
    this.draw()
    if (this.collapsed && !this.done) {
      this.collapsedFor += dt
      if (this.scraps.length === 0 || this.collapsedFor > 1.1) {
        this.done = true
        this.events.opened?.()
      }
    }
    const busy = this.nudge > 0 || this.scraps.length > 0 || this.peels.length > 0
      || this.ropes.length > 0 || (!this.tied && this.looseFor < 0.5) || (this.collapsed && !this.done)
    this.frame = this.frame === -1 ? -1 : busy ? requestAnimationFrame(this.step) : 0
  }

  private fallApart(dt: number): void {
    if (this.loose < 1) {
      this.loose = Math.min(1, this.loose + dt / (this.calm ? 0.25 : LOOSEN_SECONDS))
      if (this.loose < 1) return
      if (!this.calm) this.ropes = looseRopes(this.gift.ribbon, this.seed)
    }
    this.looseFor += dt
    const bottom = (this.canvas.height / this.dpr - this.place.y) / this.scale + 30
    for (const rope of this.ropes) moveRope(rope, dt)
    this.ropes = this.ropes.filter((rope) => rope.points.some((p) => p.y < bottom))
  }

  private moveScrap(scrap: Scrap, dt: number): boolean {
    if (scrap.wait > 0) {
      scrap.wait -= dt
      return true
    }
    scrap.age += dt
    if (this.calm) return scrap.age < 0.35
    // Paper that lies flat is held up by the air and slides to its low side;
    // paper on its edge drops.
    const flat = Math.abs(Math.cos(scrap.flip))
    const tilt = Math.sin(scrap.flip * 2 + scrap.sway)
    scrap.vy += (980 - scrap.vy * (0.7 + 2.1 * flat)) * dt
    scrap.vx += (tilt * 330 * flat - scrap.vx * 1.5) * dt
    scrap.flipSpeed += (Math.sin(scrap.age * 5 + scrap.sway) * 13 - scrap.flipSpeed * 0.9) * dt
    scrap.flip += scrap.flipSpeed * dt
    scrap.spin += (tilt * 1.6 - scrap.spin * 0.7) * dt
    scrap.turn += scrap.spin * dt
    scrap.x += scrap.vx * dt
    scrap.y += scrap.vy * dt
    const reach = Math.hypot(scrap.hw, scrap.hh)
    return this.place.y + (scrap.y - reach) * this.scale < this.canvas.height / this.dpr
  }

  private draw(): void {
    const { ctx } = this
    const s = this.scale * this.dpr
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    ctx.setTransform(s, 0, 0, s, this.place.x * this.dpr, this.place.y * this.dpr)
    ctx.save()
    if (this.nudge > 0) {
      const strength = Math.sin(this.nudge * Math.PI) ** 2
      ctx.translate(W / 2, H * 0.6)
      ctx.rotate(Math.sin(this.nudge * 26) * 0.017 * strength)
      ctx.translate(-W / 2, -H * 0.6)
    }
    if (!this.collapsed) {
      this.drawShade()
      ctx.drawImage(this.paper, 0, 0, W, H)
    }
    if (this.loose < 1) {
      if (this.calm) ctx.globalAlpha = 1 - this.loose
      drawRibbon(ctx, this.gift.ribbon, this.gift.ribbonColor, this.calm ? 0 : this.loose)
    }
    ctx.restore()
    if (!this.calm) for (const peel of this.peels) this.drawPeel(peel)
    for (const scrap of this.scraps) this.drawScrap(scrap)
    for (const rope of this.ropes) drawRope(ctx, rope, this.gift.ribbon, this.gift.ribbonColor)
  }

  /** The shadow of the paper on the card: the paper itself, tiny and dark, drawn large. */
  private drawShade(): void {
    if (this.shadeOld) {
      this.shadeOld = false
      this.shade ??= makeCanvas((W + 60) / 5, (H + 60) / 5)
      const small = this.shade.getContext('2d')!
      small.globalCompositeOperation = 'source-over'
      small.clearRect(0, 0, this.shade.width, this.shade.height)
      small.imageSmoothingQuality = 'high'
      small.drawImage(this.paper, 6, 6, W / 5, H / 5)
      small.globalCompositeOperation = 'source-in'
      small.fillStyle = '#b06a58'
      small.fillRect(0, 0, this.shade.width, this.shade.height)
    }
    const { ctx } = this
    ctx.save()
    for (const [dx, dy, grow, alpha] of [[0, 3, 0, 0.24], [1, 8, 3, 0.15], [1, 14, 6, 0.09]] as const) {
      ctx.globalAlpha = alpha
      ctx.drawImage(this.shade, -30 + dx - grow, -30 + dy - grow, W + 60 + grow * 2, H + 60 + grow * 2)
    }
    ctx.restore()
  }

  /** The loose part of a strip, folded over so that the inside shows. */
  private drawPeel(peel: Peel): void {
    const { ctx } = this
    const fold = foldAt(peel.pulled)
    const s = this.scale * this.dpr
    const { half } = STRIP
    const curl = Math.min(CURL, fold / Math.PI)
    const slice = (picture: HTMLCanvasElement, from: number, to: number, x0: number, x1: number) => {
      const wide = to - from
      if (wide < 0.2) return
      const k = (x1 - x0) / wide
      ctx.save()
      ctx.transform(-k, 0, 0, 1, x0 + (fold - from) * k, 0)
      const left = Math.max(0, fold - to)
      ctx.drawImage(picture, left * s, 0, Math.max(1, (fold - from - left) * s), picture.height, left, -half, fold - from - left, half * 2)
      ctx.restore()
    }
    ctx.save()
    ctx.translate(peel.start[0], peel.start[1])
    ctx.rotate(peel.angle)
    ctx.translate(fold, 0)
    ctx.rotate(peel.lean * 0.5)
    ctx.translate(-fold, 0)
    const bend = Math.PI * curl
    const end = fold + (fold - bend) * FLAT
    if (fold > bend + 1) {
      // Its shadow falls further away towards the lifted end.
      ctx.save()
      ctx.globalAlpha = 0.16
      ctx.translate(5, 9)
      slice(peel.dark, bend, fold, fold, end + 7)
      ctx.translate(2, 6)
      slice(peel.dark, bend, fold, fold, end + 12)
      ctx.restore()
      slice(peel.back, bend, fold, fold - 0.4, end)
    }
    const steps = 9
    for (let i = 0; i < steps; i++) {
      const a = Math.PI / 2 + ((Math.PI / 2) * i) / steps
      const b = Math.PI / 2 + ((Math.PI / 2) * (i + 1)) / steps
      const x0 = fold - curl * Math.sin(a)
      const x1 = fold - curl * Math.sin(b)
      slice(peel.back, a * curl, b * curl + 0.5, x0, x1 + 0.4)
      ctx.globalAlpha = 0.42 * (1 - i / steps) ** 1.5
      slice(peel.dark, a * curl, b * curl + 0.5, x0, x1 + 0.4)
      ctx.globalAlpha = 1
    }
    ctx.restore()
  }

  /** A falling scrap is bent, so it is drawn in narrow slices that face different ways. */
  private drawScrap(scrap: Scrap): void {
    const { ctx } = this
    ctx.save()
    ctx.translate(scrap.x, scrap.y)
    ctx.rotate(scrap.turn)
    if (this.calm) {
      ctx.globalAlpha = Math.max(0, 1 - scrap.age / 0.35)
      ctx.drawImage(scrap.front, -scrap.hw, -scrap.hh, scrap.hw * 2, scrap.hh * 2)
      ctx.restore()
      return
    }
    const count = 9
    const bend = 0.55 + Math.sin(scrap.age * 4 + scrap.sway) * 0.4
    const wide = (scrap.hw * 2) / count
    const angles = Array.from({ length: count }, (_, i) => scrap.flip + ((i + 0.5) / count - 0.5) * 2 * bend * Math.min(1, 0.3 + scrap.age * 3))
    const total = angles.reduce((sum, a) => sum + Math.cos(a) * wide, 0)
    const paint = (dark: boolean) => {
      let x = -total / 2
      angles.forEach((angle, i) => {
        const face = Math.cos(angle)
        const width = face * wide
        const back = face < 0
        // The pictures of the back are already mirrored.
        const from = back ? count - 1 - i : i
        const picture = dark ? scrap.dark : back ? scrap.back : scrap.front
        const px = picture.width / count
        const left = Math.min(x, x + width)
        const alpha = ctx.globalAlpha
        ctx.drawImage(picture, (dark && !back ? count - 1 - i : from) * px, 0, px, picture.height, left - 0.25, -scrap.hh, Math.abs(width) + 0.5, scrap.hh * 2)
        if (!dark) {
          ctx.globalAlpha = Math.min(0.5, 0.04 + 0.42 * (1 - Math.abs(face)) + (Math.sin(angle) > 0 ? 0.06 : 0))
          ctx.drawImage(scrap.dark, (back ? from : count - 1 - i) * px, 0, px, picture.height, left - 0.25, -scrap.hh, Math.abs(width) + 0.5, scrap.hh * 2)
          ctx.globalAlpha = alpha
        }
        x += width
      })
    }
    ctx.save()
    ctx.rotate(-scrap.turn)
    ctx.translate(6, 12)
    ctx.rotate(scrap.turn)
    ctx.globalAlpha = 0.2
    paint(true)
    ctx.restore()
    paint(false)
    ctx.restore()
  }
}

function drawTape(ctx: CanvasRenderingContext2D, id: string): void {
  for (const [x, y, turn] of [[252, 52, -0.05], [48, 350, 0.07]] as const) {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(turn)
    ctx.shadowColor = 'rgb(0 0 0 / .3)'
    ctx.shadowBlur = 3
    ctx.beginPath()
    ctx.moveTo(-27, -9)
    ctx.lineTo(27, -9)
    for (let i = 0; i <= 6; i++) ctx.lineTo(27 + (i % 2 ? 2 : 0), -9 + i * 3)
    ctx.lineTo(-27, 9)
    for (let i = 6; i >= 0; i--) ctx.lineTo(-27 - (i % 2 ? 2 : 0), -9 + i * 3)
    ctx.closePath()
    ctx.fillStyle = id === 'red' ? 'rgb(190 40 50 / .92)' : id === 'washi' ? 'rgb(247 226 170 / .94)' : id === 'holly' || id === 'stars' ? 'rgb(255 250 240 / .95)' : 'rgb(255 255 255 / .3)'
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.clip()
    if (id === 'washi') {
      ctx.fillStyle = '#c9573f'
      for (let i = -24; i <= 24; i += 8) {
        ctx.beginPath()
        ctx.arc(i, (i / 8) % 2 ? 3.4 : -3.4, 1.9, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (id === 'holly') {
      for (let i = -21; i <= 21; i += 14) {
        ctx.fillStyle = '#5c9a78'
        for (const side of [-1, 1]) {
          ctx.beginPath()
          ctx.ellipse(i + side * 3.6, -1.4, 3.6, 1.9, side * -0.5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = '#cf4a5c'
        ctx.beginPath()
        ctx.arc(i, 1.6, 1.8, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (id === 'stars') for (let i = -22; i <= 22; i += 11) star(ctx, i, i % 2 ? 2.4 : -2.2, 4, i, '#dfae52')
    const gloss = ctx.createLinearGradient(-20, -9, 8, 9)
    gloss.addColorStop(0, 'rgb(255 255 255 / 0)')
    gloss.addColorStop(0.5, `rgb(255 255 255 / ${id === 'clear' ? 0.34 : 0.16})`)
    gloss.addColorStop(1, 'rgb(255 255 255 / 0)')
    ctx.fillStyle = gloss
    ctx.fillRect(-30, -10, 60, 20)
    ctx.restore()
  }
}

function makeCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.ceil(width))
  canvas.height = Math.max(1, Math.ceil(height))
  return canvas
}

function trace(ctx: CanvasRenderingContext2D, points: Point[]): void {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
}

function strokeLine(ctx: CanvasRenderingContext2D, points: Point[]): void {
  ctx.beginPath()
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.stroke()
}
