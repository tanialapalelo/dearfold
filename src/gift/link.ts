import { deflateSync, Inflate, strFromU8, strToU8 } from 'fflate'
import { LIMITS, SHEET, type Gift, type Placed, type PlacedText, type Spot } from './types'

/**
 * A gift travels after the `#` of its link: `#1.<data>`. Browsers do not send
 * that part to a server. `1` is the format. Links that were already sent must
 * keep opening, so change the format only by adding a new number.
 */
const FORMAT = '1'
export const MAX_DATA = 12_000
const MAX_UNPACKED = 32 * 1024
/** Some chat apps cut links that are longer than this. */
export const LONG_LINK = 2000

export function encodeGift(gift: Gift): string {
  const spot = (s: Spot) => [s.x, s.y, s.size, s.turn].map(Math.round)
  const fields = [
    gift.card,
    gift.letter,
    gift.font,
    gift.ink,
    gift.stickers.map((s) => [s.id, ...spot(s)]),
    gift.texts.map((t) => [t.text, ...spot(t)]),
    gift.paper,
    gift.ribbon,
    gift.ribbonColor,
    gift.tape,
    gift.inside,
    gift.to,
    gift.from,
  ]
  // Apps that turn text into a link often leave out a - or _ at its end. A space
  // after the JSON changes the end, and means nothing when it is read.
  let json = JSON.stringify(fields)
  let data: string
  do {
    data = toBase64Url(deflateSync(strToU8(json), { level: 9 }))
    json += ' '
  } while (/[-_]$/.test(data))
  return `${FORMAT}.${data}`
}

/** The gift in a link's hash, or null when any part of it is missing or wrong. */
export function decodeGift(hash: string): Gift | null {
  try {
    const [format, data, ...rest] = hash.replace(/^#/, '').split('.')
    if (format !== FORMAT || !data || rest.length > 0 || data.length > MAX_DATA) return null
    return readGift(JSON.parse(unpack(fromBase64Url(data))))
  } catch {
    return null
  }
}

export function giftUrl(gift: Gift, origin: string): string {
  return `${origin}/open#${encodeGift(gift)}`
}

/** Unpacks in small steps, so that a tiny link cannot fill the memory. */
function unpack(data: Uint8Array): string {
  const parts: Uint8Array[] = []
  let size = 0
  let done = false
  const inflate = new Inflate((part, final) => {
    size += part.length
    if (size > MAX_UNPACKED) throw new Error('too large')
    parts.push(part)
    done = final
  })
  const step = 256
  for (let i = 0; i < data.length; i += step) {
    inflate.push(data.subarray(i, i + step), i + step >= data.length)
  }
  if (!done) throw new Error('cut off')
  const all = new Uint8Array(size)
  let at = 0
  for (const part of parts) {
    all.set(part, at)
    at += part.length
  }
  return strFromU8(all)
}

function readGift(value: unknown): Gift {
  const f = list(value, 13)
  if (f.length !== 13) throw new Error('wrong number of fields')
  return {
    card: id(f[0]),
    letter: text(f[1], LIMITS.letter),
    font: id(f[2]),
    ink: id(f[3]),
    stickers: list(f[4], LIMITS.stickers).map((item): Placed => {
      const s = list(item, 5)
      return { id: id(s[0]), ...spot(s, LIMITS.stickerSize) }
    }),
    texts: list(f[5], LIMITS.texts).map((item): PlacedText => {
      const t = list(item, 5)
      return { text: text(t[0], LIMITS.text), ...spot(t, LIMITS.textSize) }
    }),
    paper: id(f[6]),
    ribbon: id(f[7]),
    ribbonColor: id(f[8]),
    tape: id(f[9]),
    inside: text(f[10], LIMITS.inside),
    to: text(f[11], LIMITS.name),
    from: text(f[12], LIMITS.name),
  }
}

function list(value: unknown, max: number): unknown[] {
  if (!Array.isArray(value) || value.length > max) throw new Error('not a list')
  return value
}

function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || value.length > max) throw new Error('not a text')
  return value
}

/** Only the shape is checked here: `pick` in the catalog replaces an ID it does not know. */
function id(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9-]{1,24}$/.test(value)) throw new Error('not an ID')
  return value
}

function whole(value: unknown, min: number, max: number): number {
  if (!Number.isInteger(value) || (value as number) < min || (value as number) > max) {
    throw new Error('not a number in range')
  }
  return value as number
}

function spot(values: unknown[], size: { min: number; max: number }): Spot {
  return {
    x: whole(values[1], 0, SHEET.width),
    y: whole(values[2], 0, SHEET.maxHeight),
    size: whole(values[3], size.min, size.max),
    turn: whole(values[4], -180, 180),
  }
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function fromBase64Url(data: string): Uint8Array {
  if (!/^[A-Za-z0-9_-]+$/.test(data)) throw new Error('not base64url')
  return Uint8Array.from(atob(data.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
}
