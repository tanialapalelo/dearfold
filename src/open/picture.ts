import { pick, PAPERS, STICKERS } from '../gift/catalog'
import { SHEET, type Gift } from '../gift/types'

/** Pixels. 1080 by 1920 fills a phone's screen; a long letter makes it taller. */
const WIDTH = 1080
const HEIGHT = 1920
/** Phones refuse to draw very large pictures. */
const MAX_HEIGHT = 8000
const TOP = 130
const FOOT = 250
const SHEET_WIDTH = 900
/** The size of clouds.svg. Not every browser reports it. */
const CLOUDS = { width: 1600, height: 1000 }

/** Where the sheet goes on the picture, for a sheet of this height in sheet units. */
export function frame(sheetHeight: number) {
  const scale = Math.min(SHEET_WIDTH / SHEET.width, (MAX_HEIGHT - TOP - FOOT) / sheetHeight)
  const tall = sheetHeight * scale
  const height = Math.max(HEIGHT, Math.ceil(TOP + tall + FOOT))
  return { width: WIDTH, height, scale, x: (WIDTH - SHEET.width * scale) / 2, y: TOP + (height - TOP - FOOT - tall) / 2 }
}

interface Character {
  text: string
  /** Null for a character that takes no room of its own. */
  box: { left: number; top: number; height: number } | null
}

export interface Line {
  text: string
  left: number
  top: number
}

/** Puts characters back into the lines that the browser made of them. */
export function toLines(characters: Character[]): Line[] {
  const lines: Line[] = []
  let ended = true
  for (const { text, box } of characters) {
    if (text === '\n') {
      ended = true
      continue
    }
    const line = lines.at(-1)
    if (line && !ended && (!box || Math.abs(box.top - line.top) < box.height / 2)) {
      line.text += text
      if (box) line.left = Math.min(line.left, box.left)
    } else if (box) {
      lines.push({ text, left: box.left, top: box.top })
      ended = false
    }
  }
  return lines.map((line) => ({ ...line, text: line.text.trimEnd() })).filter((line) => line.text !== '')
}

export type Way = 'share' | 'download' | 'show'

/** A phone keeps pictures through its share menu. Browsers inside apps often have none and cannot download. */
export function wayToSave(phone: boolean, canShare: boolean): Way {
  if (!phone) return 'download'
  return canShare ? 'share' : 'show'
}

/**
 * Draws the letter as a picture, in this browser. `page` is the sheet on the
 * screen: a flat copy of it says where every line breaks.
 */
export async function drawPicture(gift: Gift, page: HTMLElement): Promise<File> {
  // A sticker this version does not know is left out, as on the sheet.
  const known = gift.stickers.filter((s) => STICKERS.some((sticker) => sticker.id === s.id))
  const [clouds, stickers] = await Promise.all([
    load('/clouds.svg'),
    Promise.all(known.map((s) => load(`/stickers/${s.id}.webp`))),
    document.fonts.ready,
  ])
  const canvas = document.createElement('canvas')
  // Gone again before the browser shows anything.
  const { host, copy } = flatCopy(page)
  try {
    const place = frame(copy.offsetHeight)
    canvas.width = place.width
    canvas.height = place.height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('no canvas')
    const colors = getComputedStyle(document.documentElement)

    ctx.fillStyle = pick(PAPERS, gift.paper).sky
    ctx.fillRect(0, 0, place.width, place.height)
    const cover = Math.max(place.width / CLOUDS.width, HEIGHT / CLOUDS.height)
    const cloud = { width: CLOUDS.width * cover, height: CLOUDS.height * cover }
    ctx.drawImage(clouds, (place.width - cloud.width) / 2, place.height - cloud.height, cloud.width, cloud.height)

    ctx.fillStyle = colors.getPropertyValue('--berry')
    ctx.textAlign = 'center'
    ctx.font = '400 54px Borel, cursive'
    ctx.fillText('Dearfold', place.width / 2, place.height - 134)
    ctx.fillStyle = colors.getPropertyValue('--words')
    ctx.font = '700 30px Quicksand, sans-serif'
    ctx.fillText(location.host, place.width / 2, place.height - 78)
    ctx.textAlign = 'left'

    ctx.translate(place.x, place.y)
    ctx.scale(place.scale, place.scale)
    const sheet = new Path2D()
    sheet.roundRect(0, 0, SHEET.width, copy.offsetHeight, 6)
    ctx.save()
    ctx.shadowColor = 'rgb(160 88 63 / .32)'
    ctx.shadowBlur = 50
    ctx.shadowOffsetY = 24
    ctx.fillStyle = colors.getPropertyValue('--milk')
    ctx.fill(sheet)
    ctx.restore()
    ctx.clip(sheet)

    const corner = copy.getBoundingClientRect()
    write(ctx, copy.querySelector<HTMLElement>('.letter-text')!, corner)

    known.forEach((s, i) => {
      ctx.save()
      ctx.translate(s.x, s.y)
      ctx.rotate((s.turn * Math.PI) / 180)
      drawSticker(ctx, stickers[i]!, s.size, place.scale)
      ctx.restore()
    })
    copy.querySelectorAll<HTMLElement>('.added-text').forEach((text, i) => {
      const spot = gift.texts[i]!
      text.style.transform = 'none'
      const box = text.getBoundingClientRect()
      ctx.save()
      ctx.translate(spot.x, spot.y)
      ctx.rotate((spot.turn * Math.PI) / 180)
      ctx.translate(-box.width / 2, -box.height / 2)
      write(ctx, text, box)
      ctx.restore()
    })
  } finally {
    host.remove()
  }
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw new Error('no picture')
  return new File([blob], 'letter.png', { type: 'image/png' })
}

async function load(src: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** The sheet on the screen is scaled and tilted. This copy is neither, and nobody sees it. */
function flatCopy(page: HTMLElement) {
  const host = document.createElement('div')
  host.className = 'flat-copy'
  host.ariaHidden = 'true'
  const copy = page.cloneNode(true) as HTMLElement
  copy.style.transform = 'none'
  host.append(copy)
  document.body.append(host)
  return { host, copy }
}

function write(ctx: CanvasRenderingContext2D, element: HTMLElement, corner: DOMRect) {
  const style = getComputedStyle(element)
  ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
  ctx.fillStyle = style.color
  const rise = ctx.measureText('x').fontBoundingBoxAscent
  const range = document.createRange()
  const characters: Character[] = []
  for (const node of element.childNodes) {
    let at = 0
    for (const text of node.textContent ?? '') {
      range.setStart(node, at)
      range.setEnd(node, (at += text.length))
      const rects = range.getClientRects()
      characters.push({ text, box: rects[rects.length - 1] ?? null })
    }
  }
  for (const line of toLines(characters)) ctx.fillText(line.text, line.left - corner.left, line.top - corner.top + rise)
}

/** The white edge is made of shadows: Safari has no filters on a canvas. */
function drawSticker(ctx: CanvasRenderingContext2D, image: HTMLImageElement, width: number, scale: number) {
  const height = (width * image.naturalHeight) / image.naturalWidth
  const draw = () => ctx.drawImage(image, -width / 2, -height / 2, width, height)
  const edge = 1.7 * scale
  ctx.shadowColor = 'rgb(122 44 76 / .3)'
  ctx.shadowBlur = 3 * scale
  ctx.shadowOffsetY = 3 * scale
  draw()
  ctx.shadowColor = '#fff'
  ctx.shadowBlur = 0
  for (let i = 0; i < 16; i++) {
    ctx.shadowOffsetX = Math.cos((i * Math.PI) / 8) * edge
    ctx.shadowOffsetY = Math.sin((i * Math.PI) / 8) * edge
    draw()
  }
}
