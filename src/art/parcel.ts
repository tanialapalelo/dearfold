import type { Gift } from '../gift/types'
import { agePaper, grain, paintInside, paintPaper } from './papers'
import { contains, cutPieces, type Piece, type Point } from './pieces'
import { randomFrom, seedOf } from './random'
import { drawRibbon } from './ribbon'

/** The parcel is drawn in these units and scaled to the size it has on screen. */
export const PARCEL = { width: 300, height: 400 } as const
const { width: W, height: H } = PARCEL
const COLS = 5
const ROWS = 7
const UNTIE_SECONDS = 1.35
/** When this much is gone, the rest falls by itself. */
const ENOUGH = 0.7

type Wrapping = Pick<Gift, 'paper' | 'ribbon' | 'ribbonColor' | 'tape' | 'inside'>

export interface Place {
  x: number
  y: number
  width: number
}

interface Events {
  untied?: () => void
  torn?: () => void
  opened?: () => void
}

interface Scrap {
  front: HTMLCanvasElement
  back: HTMLCanvasElement
  /** Half the size of the pictures, in parcel units. */
  hw: number
  hh: number
  x: number
  y: number
  vx: number
  vy: number
  turn: number
  spin: number
  sway: number
  age: number
  wait: number
}

/** A wrapped parcel on a canvas: draws it, unties it and tears it. */
export class Parcel {
  private readonly ctx: CanvasRenderingContext2D
  private readonly pieces: Piece[]
  private readonly random: () => number
  private gone = new Set<number>()
  private scraps: Scrap[] = []
  private place: Place = { x: 0, y: 0, width: 0 }
  private dpr = 1
  private printed!: HTMLCanvasElement
  private inside!: HTMLCanvasElement
  /** The paper that is left, with its shadow. Drawn again only after a tear. */
  private rest!: HTMLCanvasElement
  private untying = 0
  private sheen = 0
  private frame = 0
  private last = 0
  private finished = false
  tied: boolean

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gift: Wrapping,
    private readonly events: Events = {},
    private readonly calm = false,
  ) {
    this.ctx = canvas.getContext('2d')!
    const seed = seedOf(JSON.stringify([gift.paper, gift.ribbon, gift.ribbonColor, gift.tape, gift.inside]))
    this.pieces = cutPieces(W, H, COLS, ROWS, seed)
    this.random = randomFrom(seed + 5)
    this.tied = gift.ribbon !== 'none'
    if (!this.tied) this.untying = 1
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
    this.redrawPaper()
    this.start()
  }

  /** The light runs over the ribbon once. */
  shine(): void {
    if (this.calm) return
    this.sheen = 0.001
    this.start()
  }

  untie(): void {
    if (!this.tied) return
    this.tied = false
    this.untying = 0.0001
    this.events.untied?.()
    this.start()
  }

  get canTear(): boolean {
    return !this.tied && this.untying > 0.55
  }

  /** Tears the piece under this point, in CSS pixels of the canvas. */
  tearAt(x: number, y: number): void {
    if (!this.canTear) return
    const px = (x - this.place.x) / this.scale
    const py = (y - this.place.y) / this.scale
    const index = this.pieces.findIndex((piece, i) => !this.gone.has(i) && contains(piece.outline, px, py))
    if (index >= 0) this.tear(index)
  }

  /** Tears one of the pieces that are left, from the top down. */
  tearNext(): void {
    if (!this.canTear) return
    const left = this.pieces.map((_, i) => i).filter((i) => !this.gone.has(i))
    if (left.length) this.tear(left[Math.floor(this.random() * Math.min(5, left.length))]!)
  }

  destroy(): void {
    cancelAnimationFrame(this.frame)
    this.frame = -1
  }

  private get scale(): number {
    return this.place.width / W
  }

  private tear(index: number): void {
    this.throwScrap(index, 0)
    this.events.torn?.()
    if (!this.finished && this.gone.size >= this.pieces.length * ENOUGH) {
      this.finished = true
      const left = this.pieces.map((_, i) => i).filter((i) => !this.gone.has(i))
      left.forEach((i, n) => this.throwScrap(i, 0.12 + n * 0.035))
    }
    this.redrawPaper()
    this.start()
  }

  private throwScrap(index: number, wait: number): void {
    const piece = this.pieces[index]!
    this.gone.add(index)
    const [cx, cy] = piece.center
    const { front, back, hw, hh } = this.cutOut(piece)
    this.scraps.push({
      front, back, hw, hh,
      x: cx,
      y: cy,
      vx: (cx - W / 2) * 0.75 + (this.random() - 0.5) * 90,
      vy: -150 - this.random() * 120,
      turn: 0,
      spin: (this.random() - 0.5) * 3.4,
      sway: this.random() * 6,
      age: 0,
      wait,
    })
  }

  /** Both sides of one torn piece, each with a white torn edge. */
  private cutOut(piece: Piece) {
    const pad = 7
    const xs = piece.outline.map((p) => p[0])
    const ys = piece.outline.map((p) => p[1])
    const x = Math.min(...xs) - pad
    const y = Math.min(...ys) - pad
    const w = Math.max(...xs) + pad - x
    const h = Math.max(...ys) + pad - y
    const s = this.scale * this.dpr
    const side = (picture: HTMLCanvasElement, mirrored: boolean) => {
      const canvas = makeCanvas(w * s, h * s)
      const ctx = canvas.getContext('2d')!
      ctx.scale(s, s)
      const points = piece.outline.map(([px, py]): Point => [mirrored ? w - (px - x) : px - x, py - y])
      trace(ctx, points)
      ctx.fillStyle = ctx.strokeStyle = mirrored ? '#fffdf6' : '#fbf7ee'
      ctx.lineWidth = 5
      ctx.lineJoin = 'bevel'
      ctx.fill()
      ctx.stroke()
      ctx.clip()
      ctx.drawImage(picture, -x, -y, W, H)
      return canvas
    }
    return { front: side(this.printed, false), back: side(this.inside, true), hw: w / 2, hh: h / 2 }
  }

  private sheet(draw: (ctx: CanvasRenderingContext2D) => void): HTMLCanvasElement {
    const s = this.scale * this.dpr
    const canvas = makeCanvas(W * s, H * s)
    const ctx = canvas.getContext('2d')!
    ctx.scale(s, s)
    draw(ctx)
    return canvas
  }

  private redrawPaper(): void {
    const s = this.scale * this.dpr
    const paper = this.sheet((ctx) => {
      ctx.drawImage(this.printed, 0, 0, W, H)
      if (this.gone.size === 0) return
      ctx.lineJoin = 'round'
      ctx.globalCompositeOperation = 'destination-out'
      for (const i of this.gone) {
        const { outline, sides } = this.pieces[i]!
        trace(ctx, outline)
        ctx.fill()
        // Closes the hairline between two holes.
        ctx.lineWidth = 1.6
        for (const { line, other } of sides) {
          if (other === null || this.gone.has(other)) strokeLine(ctx, line)
        }
      }
      // White fibres along the hole, only on the paper that is left.
      ctx.globalCompositeOperation = 'source-atop'
      for (const i of this.gone) {
        this.pieces[i]!.sides.forEach(({ line, other }, side) => {
          if (other === null || this.gone.has(other)) return
          const random = randomFrom(i * 4 + side + 1)
          const frayed = line.map(([x, y]): Point => [x + (random() - 0.5) * 5, y + (random() - 0.5) * 5])
          ctx.strokeStyle = 'rgb(60 40 40 / .28)'
          ctx.lineWidth = 11
          strokeLine(ctx, frayed)
          ctx.strokeStyle = '#fbf7ee'
          ctx.lineWidth = 8.5
          strokeLine(ctx, frayed)
          ctx.lineWidth = 6
          strokeLine(ctx, line)
        })
      }
      grain(ctx, W, H)
    })
    const pad = 40
    this.rest = makeCanvas((W + pad * 2) * s, (H + pad * 2) * s)
    const ctx = this.rest.getContext('2d')!
    ctx.shadowColor = 'rgb(8 8 28 / .55)'
    ctx.shadowBlur = 13 * s
    ctx.shadowOffsetY = 6 * s
    if (this.gone.size < this.pieces.length) ctx.drawImage(paper, pad * s, pad * s)
  }

  private start(): void {
    if (this.frame !== 0) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.step)
  }

  private readonly step = (now: number) => {
    const dt = Math.min(0.04, (now - this.last) / 1000)
    this.last = now
    if (!this.tied && this.untying < 1) this.untying = Math.min(1, this.untying + dt / (this.calm ? 0.3 : UNTIE_SECONDS))
    if (this.sheen > 0) this.sheen = this.sheen >= 1 ? 0 : Math.min(1, this.sheen + dt / 1.7)
    this.scraps = this.scraps.filter((scrap) => this.move(scrap, dt))
    this.draw()
    if (this.finished && this.scraps.length === 0) {
      this.finished = false
      this.events.opened?.()
    }
    const busy = this.sheen > 0 || this.scraps.length > 0 || (!this.tied && this.untying < 1)
    this.frame = this.frame === -1 ? -1 : busy ? requestAnimationFrame(this.step) : 0
  }

  private move(scrap: Scrap, dt: number): boolean {
    if (scrap.wait > 0) {
      scrap.wait -= dt
      return true
    }
    scrap.age += dt
    if (this.calm) return scrap.age < 0.35
    scrap.vy = Math.min(430, scrap.vy + 980 * dt)
    scrap.vx *= 1 - 1.1 * dt
    scrap.x += (scrap.vx + Math.sin(scrap.age * 4 + scrap.sway) * 42) * dt
    scrap.y += scrap.vy * dt
    scrap.turn += scrap.spin * dt
    scrap.spin *= 1 - 0.8 * dt
    return this.place.y + (scrap.y - scrap.hh * 1.5) * this.scale < this.canvas.height / this.dpr
  }

  private draw(): void {
    const { ctx } = this
    const s = this.scale * this.dpr
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
    ctx.setTransform(s, 0, 0, s, this.place.x * this.dpr, this.place.y * this.dpr)
    ctx.drawImage(this.rest, -40, -40, W + 80, H + 80)
    drawRibbon(ctx, this.gift.ribbon, this.gift.ribbonColor, this.untying, this.sheen)
    for (const scrap of this.scraps) this.drawScrap(scrap)
  }

  private drawScrap(scrap: Scrap): void {
    const { ctx } = this
    ctx.save()
    ctx.translate(scrap.x, scrap.y)
    if (this.calm) {
      ctx.globalAlpha = Math.max(0, 1 - scrap.age / 0.35)
      ctx.drawImage(scrap.front, -scrap.hw, -scrap.hh, scrap.hw * 2, scrap.hh * 2)
      ctx.restore()
      return
    }
    // One flip, then it drifts down with the printed inside facing up.
    const t = Math.min(1, scrap.age / 0.5)
    const flip = Math.PI * (1 - (1 - t) ** 2) + Math.sin(scrap.age * 3.2 + scrap.sway) * 0.38 * t
    const face = Math.cos(flip)
    const lift = 1 + Math.sin(t * Math.PI) * 0.22
    ctx.rotate(scrap.turn)
    ctx.scale(Math.max(0.03, Math.abs(face)) * lift, lift)
    const s = this.scale * this.dpr
    ctx.shadowColor = 'rgb(8 8 28 / .45)'
    ctx.shadowBlur = 9 * s
    ctx.shadowOffsetY = 9 * s * lift
    ctx.drawImage(face > 0 ? scrap.front : scrap.back, -scrap.hw, -scrap.hh, scrap.hw * 2, scrap.hh * 2)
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
    ctx.fillStyle = id === 'red' ? 'rgb(190 40 50 / .92)' : id === 'washi' ? 'rgb(247 226 170 / .94)' : 'rgb(255 255 255 / .3)'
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
