import { deflateSync, strToU8 } from 'fflate'
import { describe, expect, it } from 'vitest'
import { CARDS, pick, PAPERS } from './catalog'
import { decodeGift, encodeGift, giftUrl, MAX_DATA } from './link'
import { sampleGift } from './sample'
import { emptyGift, LIMITS, SHEET, type Gift } from './types'

const pack = (value: unknown) =>
  `1.${Buffer.from(deflateSync(strToU8(typeof value === 'string' ? value : JSON.stringify(value)))).toString('base64url')}`

const fields = (): unknown[] => [
  'pines', 'Hello', 'aurore', 'blue', [['bear', 10, 20, 40, 0]], [['hi', 10, 20, 20, 0]],
  'mega', 'bow', 'red', 'clear', 'miss you', 'you', 'me',
]

const withField = (index: number, value: unknown) => {
  const f = fields()
  f[index] = value
  return pack(f)
}

describe('a gift in a link', () => {
  it('comes back exactly as it was', () => {
    expect(decodeGift(`#${encodeGift(sampleGift)}`)).toEqual(sampleGift)
    expect(decodeGift(encodeGift(emptyGift()))).toEqual(emptyGift())
  })

  it('keeps emoji, line breaks and other alphabets', () => {
    const gift = { ...sampleGift, letter: 'Halo 👩‍👩‍👧\nこんにちは\n<b>& "quotes"' }
    expect(decodeGift(encodeGift(gift))).toEqual(gift)
  })

  it('never ends in a sign that apps leave out when they turn text into a link', () => {
    for (let i = 0; i < 600; i++) {
      const gift = { ...sampleGift, letter: `Letter number ${i}` }
      const data = encodeGift(gift)
      expect(data).toMatch(/[A-Za-z0-9]$/)
      expect(decodeGift(data)).toEqual(gift)
    }
  })

  it('is only in the part after the #', () => {
    const url = new URL(giftUrl(sampleGift, 'https://example.test'))
    expect(url.pathname + url.search).toBe('/open')
  })

  it('stays short for a usual letter', () => {
    expect(giftUrl(sampleGift, 'https://dearfold.example.com').length).toBeLessThan(600)
  })

  it('fits even when it is as large as the editor allows', () => {
    let seed = 1
    const noise = (length: number) =>
      Array.from({ length }, () => {
        seed = (seed * 16807) % 2147483647
        return String.fromCharCode(0x4e00 + (seed % 20000))
      }).join('')
    const spot = () => ({ x: (seed * 7) % SHEET.width, y: (seed * 3) % SHEET.maxHeight, turn: -(seed % 180) })
    const gift: Gift = {
      ...sampleGift,
      letter: noise(LIMITS.letter),
      stickers: Array.from({ length: LIMITS.stickers }, () => (noise(1), { id: 'strawberry', size: 24 + (seed % 130), ...spot() })),
      texts: Array.from({ length: LIMITS.texts }, () => ({ text: noise(LIMITS.text), size: 12 + (seed % 50), ...spot() })),
      inside: noise(LIMITS.inside),
      to: noise(LIMITS.name),
      from: noise(LIMITS.name),
    }
    const data = encodeGift(gift)
    expect(data.length).toBeLessThan(MAX_DATA)
    expect(decodeGift(data)).toEqual(gift)
  })

  it('opens a link that was sent earlier', () => {
    // Made on 2026-12-24. If this fails, letters that people already sent are broken.
    const old =
      '1.JY5BbsQgDEWvYrF2RzMpGtF1u5lFT5DJgjRWQhMgwiDE7Ws6G3_7Wfb_ozpdIFaovsgmaLHgMzzDA3Y6M-TNhd2FFewcSx8Jqg' +
      'uZElSCuaRAyz_8iXF3xGDDAjZTZ16GVm27wAO2eHbmGFo3obAw_BbOYBmqTf5ol276TSk1-NyS4-wtSxBPEsyWFFNv5qOIjKN62S' +
      'm8a9RXg_cB3256wlHlRIIHY_D9Y0Cj0UyCRyX-AfiI9WgKb-aKWl9xkDMte-Vptf19rFLXeCwi1fLmRL1jSR2LtK8qkaY_'
    expect(decodeGift(old)).toEqual({ ...sampleGift, ribbonColor: 'gold', tape: 'washi' })
  })

  it('draws the default for an ID it does not know', () => {
    const gift = decodeGift(withField(0, 'future-card'))
    expect(gift?.card).toBe('future-card')
    expect(pick(CARDS, gift!.card).id).toBe('fireworks')
    expect(pick(PAPERS, 'future-paper').id).toBe('mega')
  })
})

describe('a broken or hostile link', () => {
  it('is refused at every place it can be cut', () => {
    const data = encodeGift(sampleGift)
    for (let length = 0; length < data.length; length++) {
      expect(decodeGift(data.slice(0, length)), `cut at ${length}`).toBeNull()
    }
  })

  it.each([
    ['nothing', ''],
    ['another format', encodeGift(sampleGift).replace('1.', '2.')],
    ['extra parts', `${encodeGift(sampleGift)}.x`],
    ['characters that are not base64url', '1.%%%'],
    ['data that is not JSON', pack('hello')],
    ['an object', pack({})],
    ['too few fields', pack(fields().slice(0, 5))],
    ['a letter that is too long', withField(1, 'a'.repeat(LIMITS.letter + 1))],
    ['a letter that is not text', withField(1, { html: '<b>' })],
    ['an ID with a path in it', withField(0, '../../x')],
    ['too many stickers', withField(4, Array(LIMITS.stickers + 1).fill(['bear', 1, 1, 40, 0]))],
    ['a sticker outside the sheet', withField(4, [['bear', 9999, 1, 40, 0]])],
    ['a giant sticker', withField(4, [['bear', 1, 1, 9999, 0]])],
    ['a position that is not whole', withField(4, [['bear', 1.5, 1, 40, 0]])],
    ['a name that is too long', withField(11, 'a'.repeat(LIMITS.name + 1))],
    ['too much data', `1.${'A'.repeat(MAX_DATA + 1)}`],
  ])('is refused: %s', (_name, hash) => {
    expect(decodeGift(hash)).toBeNull()
  })

  it('cannot unpack to something huge', () => {
    const bomb = pack(`["${'a'.repeat(8_000_000)}"]`)
    expect(bomb.length).toBeLessThan(MAX_DATA)
    const start = performance.now()
    expect(decodeGift(bomb)).toBeNull()
    expect(performance.now() - start).toBeLessThan(200)
  })
})
