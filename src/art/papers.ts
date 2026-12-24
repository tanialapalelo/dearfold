import { randomFrom } from './random'

type Ctx = CanvasRenderingContext2D
const TAU = Math.PI * 2
/** A cloud: where it starts, then three points for every curve. */
const CLOUD = [
  -50, 13, -58, 2, -46, -9, -35, -5, -37, -20, -17, -27, -8, -16, -1, -29, 21, -26, 21, -11, 32, -18, 45, -9, 40, 1,
  52, -1, 57, 11, 47, 15, 36, 20, 26, 11, 14, 17, 4, 23, -9, 12, -20, 17, -31, 22, -42, 21, -50, 13,
]

/** Draws printed paper over a w by h area, in units where a parcel is 300 wide. */
export function paintPaper(ctx: Ctx, id: string, w: number, h: number): void {
  ;(PRINTS[id] ?? PRINTS.mega!)(ctx, w, h)
}

const PRINTS: Record<string, (ctx: Ctx, w: number, h: number) => void> = {
  // The layered clouds of mega mendung, a batik pattern from Cirebon.
  mega(ctx, w, h) {
    fill(ctx, '#f6c6cd', w, h)
    const layers: [number, string][] = [
      [1, '#fffaf2'], [0.88, '#e4eefa'], [0.74, '#cbdff4'], [0.59, '#b0ceed'], [0.43, '#97bbe4'], [0.26, '#80a8da'],
    ]
    const random = randomFrom(61)
    for (let row = -1; row * 47 < h + 60; row++) {
      for (let col = -1; col * 104 < w + 120; col++) {
        const x = col * 104 + (row % 2 ? 52 : 0)
        // Drawn by hand: no two clouds are the same.
        const wobble = Array.from({ length: 24 }, () => (random() - 0.5) * 6.5)
        const tilt = (random() - 0.5) * 0.13
        const grow = 0.93 + random() * 0.17
        const drop = (random() - 0.5) * 6
        const flip = random() > 0.5 ? -1 : 1
        for (const [size, color] of layers) {
          ctx.save()
          ctx.translate(x + 46, row * 47 + 30 + drop)
          ctx.rotate(tilt)
          ctx.scale(size * grow * flip, size * grow)
          cloud(ctx, wobble)
          ctx.fillStyle = color
          ctx.fill()
          ctx.restore()
        }
      }
    }
    dyed(ctx, w, h, random)
    cracks(ctx, w, h, random)
  },
  // Checks in the style of Bugis-Makassar silk weaving.
  silk(ctx, w, h) {
    fill(ctx, '#f4c0d3', w, h)
    const band = (at: number, size: number, color: string) => {
      ctx.fillStyle = color
      for (let x = at; x < w; x += 60) ctx.fillRect(x, 0, size, h)
      for (let y = at; y < h; y += 60) ctx.fillRect(0, y, w, size)
    }
    band(6, 17, 'rgb(253 226 160 / .75)')
    band(36, 9, 'rgb(158 160 222 / .55)')
    band(27, 1.4, '#fffaf0')
    band(50, 1.4, '#fffaf0')
    band(13.5, 1, 'rgb(255 255 255 / .8)')
    ctx.fillStyle = 'rgb(255 255 255 / .055)'
    for (let y = 0; y < h; y += 1.6) ctx.fillRect(0, y, w, 0.7)
    ctx.fillStyle = 'rgb(0 0 0 / .07)'
    for (let x = 0; x < w; x += 1.6) ctx.fillRect(x, 0, 0.7, h)
  },
  pine(ctx, w, h) {
    fill(ctx, '#dcecdc', w, h)
    const random = randomFrom(41)
    scatter(w, h, 46, (x, y) => {
      ctx.save()
      ctx.translate(x + random() * 8, y + random() * 8)
      ctx.rotate(random() * TAU)
      ctx.lineCap = 'round'
      ctx.strokeStyle = '#7fae92'
      ctx.lineWidth = 1.5
      line(ctx, 0, -15, 0, 15)
      for (let i = -11; i < 13; i += 4) {
        const reach = 9 - Math.abs(i) * 0.25
        ctx.strokeStyle = i % 8 ? '#8fbca0' : '#a6ccb3'
        line(ctx, 0, i, -reach, i - 6)
        line(ctx, 0, i, reach, i - 6)
      }
      ctx.restore()
      for (const [dx, dy] of [[15, 13], [20, 8], [20, 15]] as const) {
        dot(ctx, x + dx, y + dy, 2.7, '#ea8299')
        dot(ctx, x + dx - 0.8, y + dy - 0.8, 0.8, '#ffc9c4')
      }
    })
  },
  candy(ctx, w, h) {
    fill(ctx, '#fffaf3', w, h)
    ctx.save()
    ctx.rotate(-Math.PI / 4)
    for (let x = -h; x < w + h; x += 34) {
      ctx.fillStyle = '#f2a0b2'
      ctx.fillRect(x, -h, 14, (w + h) * 2)
      ctx.fillStyle = '#f9ccd5'
      ctx.fillRect(x + 20, -h, 2, (w + h) * 2)
    }
    ctx.restore()
  },
  kraft(ctx, w, h) {
    fill(ctx, '#e9cfa8', w, h)
    const random = randomFrom(9)
    for (let i = 0; i < 420; i++) {
      ctx.strokeStyle = random() > 0.5 ? 'rgb(94 62 28 / .16)' : 'rgb(255 240 210 / .2)'
      ctx.lineWidth = 0.6
      const x = random() * w
      const y = random() * h
      line(ctx, x, y, x + random() * 9 - 4, y + random() * 5 - 2)
    }
    ctx.strokeStyle = '#fff6e2'
    ctx.lineCap = 'round'
    ctx.lineWidth = 1.5
    scatter(w, h, 38, (x, y) => {
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 4
        line(ctx, x - Math.cos(a) * 5, y - Math.sin(a) * 5, x + Math.cos(a) * 5, y + Math.sin(a) * 5)
      }
    })
  },
  snow(ctx, w, h) {
    fill(ctx, '#bfd9f0', w, h)
    const random = randomFrom(23)
    scatter(w, h, 25, (x, y) => {
      dot(ctx, x + random() * 10, y + random() * 10, 1.4 + random() * 3.6, random() > 0.25 ? '#ffffff' : '#e8f3fb')
    })
  },
}

/** Creases, soft light from the top left and paper grain, over what is already drawn. */
export function agePaper(ctx: Ctx, w: number, h: number, seed: number): void {
  const random = randomFrom(seed)
  const crease = (x1: number, y1: number, x2: number, y2: number, depth: number) => {
    const length = Math.hypot(x2 - x1, y2 - y1)
    const nx = -(y2 - y1) / length
    const ny = (x2 - x1) / length
    for (const [side, color] of [[1, '120 50 70'], [-1, '255 255 255']] as const) {
      const shade = ctx.createLinearGradient(x1, y1, x1 + nx * 9 * side, y1 + ny * 9 * side)
      shade.addColorStop(0, `rgb(${color} / ${depth})`)
      shade.addColorStop(1, `rgb(${color} / 0)`)
      ctx.fillStyle = shade
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.lineTo(x2 + nx * 9 * side, y2 + ny * 9 * side)
      ctx.lineTo(x1 + nx * 9 * side, y1 + ny * 9 * side)
      ctx.fill()
    }
  }
  crease(0, h * 0.14, w, h * 0.115, 0.07)
  crease(0, h * 0.86, w, h * 0.885, 0.07)
  crease(w * 0.07, 0, w * 0.06, h, 0.05)
  crease(w * 0.94, 0, w * 0.945, h, 0.05)
  for (let i = 0; i < 13; i++) {
    const x = random() * w
    const y = random() * h
    const a = random() * TAU
    const length = 24 + random() * 66
    crease(x, y, x + Math.cos(a) * length, y + Math.sin(a) * length, 0.015 + random() * 0.03)
  }
  const light = ctx.createRadialGradient(w * 0.25, h * 0.12, 0, w * 0.25, h * 0.12, h * 1.1)
  light.addColorStop(0, 'rgb(255 246 222 / .3)')
  light.addColorStop(0.45, 'rgb(255 246 222 / 0)')
  light.addColorStop(1, 'rgb(140 70 90 / .12)')
  ctx.fillStyle = light
  ctx.fillRect(0, 0, w, h)
  grain(ctx, w, h)
}

let noise: HTMLCanvasElement | undefined

export function grain(ctx: Ctx, w: number, h: number): void {
  if (!noise) {
    noise = document.createElement('canvas')
    noise.width = noise.height = 160
    const random = randomFrom(77)
    const n = noise.getContext('2d')!
    const pixels = n.createImageData(160, 160)
    for (let i = 0; i < pixels.data.length; i += 4) {
      pixels.data.fill(random() > 0.5 ? 255 : 0, i, i + 3)
      pixels.data[i + 3] = random() * 11
    }
    n.putImageData(pixels, 0, 0)
  }
  const pattern = ctx.createPattern(noise, 'repeat')!
  pattern.setTransform(new DOMMatrix().scale(0.55))
  ctx.fillStyle = pattern
  ctx.fillRect(0, 0, w, h)
}

/** The inside of the wrapping paper, with the sender's words printed all over. */
export function paintInside(ctx: Ctx, words: string, w: number, h: number): void {
  fill(ctx, '#fffaf0', w, h)
  if (words.trim()) {
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(-0.12)
    ctx.font = '19px "Nanum Pen Script", cursive'
    ctx.fillStyle = '#d0567a'
    ctx.textBaseline = 'middle'
    const step = ctx.measureText(words).width + 13
    for (let row = 0, y = -h; y < h; y += 17, row++) {
      for (let x = -w * 1.2 - (row % 2) * step * 0.5; x < w * 1.2; x += step) ctx.fillText(words, x, y)
    }
    ctx.restore()
  }
  grain(ctx, w, h)
}

/** Dye takes unevenly in cloth: large soft patches, a little lighter or darker. */
function dyed(ctx: Ctx, w: number, h: number, random: () => number) {
  for (let i = 0; i < 16; i++) {
    const x = random() * w
    const y = random() * h
    const r = 40 + random() * 80
    const patch = ctx.createRadialGradient(x, y, 0, x, y, r)
    const color = random() > 0.5 ? '255 250 236' : '226 120 150'
    patch.addColorStop(0, `rgb(${color} / .13)`)
    patch.addColorStop(1, `rgb(${color} / 0)`)
    ctx.fillStyle = patch
    ctx.fillRect(x - r, y - r, r * 2, r * 2)
  }
}

/** Fine lines where dye ran into cracks in the wax. */
function cracks(ctx: Ctx, w: number, h: number, random: () => number) {
  ctx.lineCap = 'round'
  for (let i = 0; i < 70; i++) {
    let x = random() * w
    let y = random() * h
    let a = random() * TAU
    ctx.strokeStyle = `rgb(110 90 160 / ${0.08 + random() * 0.14})`
    ctx.lineWidth = 0.35 + random() * 0.5
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 3 + random() * 9; k > 0; k--) {
      a += (random() - 0.5) * 1.1
      x += Math.cos(a) * 6
      y += Math.sin(a) * 6
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function cloud(ctx: Ctx, wobble: number[]) {
  const [x0, y0, ...rest] = CLOUD.map((n, i) => n + (wobble[i % wobble.length] ?? 0) * (i % 2 ? 0.6 : 1))
  ctx.beginPath()
  ctx.moveTo(x0!, y0!)
  for (let i = 0; i + 5 < rest.length; i += 6) {
    ctx.bezierCurveTo(rest[i]!, rest[i + 1]!, rest[i + 2]!, rest[i + 3]!, rest[i + 4]!, rest[i + 5]!)
  }
  ctx.closePath()
}

function fill(ctx: Ctx, color: string, w: number, h: number) {
  ctx.fillStyle = color
  ctx.fillRect(0, 0, w, h)
}

function line(ctx: Ctx, x1: number, y1: number, x2: number, y2: number) {
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function dot(ctx: Ctx, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
}

function scatter(w: number, h: number, step: number, draw: (x: number, y: number) => void) {
  for (let row = 0; row * step < h + step; row++) {
    for (let col = 0; col * step < w + step; col++) draw(col * step + (row % 2 ? step / 2 : 0), row * step)
  }
}
