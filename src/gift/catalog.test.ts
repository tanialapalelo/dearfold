import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { CARD_KINDS, CARDS, FONT_KINDS, FONTS, INKS, PAPERS, RIBBON_COLORS, RIBBONS, STICKERS, TAPES } from './catalog'
import { emptyGift } from './types'

const lists = { CARDS, FONTS, INKS, STICKERS, PAPERS, RIBBONS, RIBBON_COLORS, TAPES }

it.each(Object.entries(lists))('%s has IDs that fit in a link and are used once', (_name, list) => {
  const ids = list.map((item) => item.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,24}$/)
})

it('starts every list with the default of a new gift', () => {
  const gift = emptyGift()
  expect([CARDS, FONTS, INKS, PAPERS, RIBBONS, RIBBON_COLORS, TAPES].map((list) => list[0]!.id)).toEqual([
    gift.card, gift.font, gift.ink, gift.paper, gift.ribbon, gift.ribbonColor, gift.tape,
  ])
})

it('draws every card, and shows it under a kind that exists', () => {
  const art = readFileSync('src/art/CardArt.tsx', 'utf8') + readFileSync('src/art/newYearCards.tsx', 'utf8')
  for (const { id, kind } of CARDS) {
    expect(art, id).toContain(`\n  ${id}: (`)
    expect(CARD_KINDS.map((k) => k.id), id).toContain(kind)
  }
})

it('has a print for every paper, not the default one', () => {
  const prints = readFileSync('src/art/papers.ts', 'utf8')
  for (const { id } of PAPERS) expect(prints, id).toContain(`\n  ${id}(ctx, w, h) {`)
})

it('gives every sticker a name of its own', () => {
  expect(new Set(STICKERS.map((s) => s.name)).size).toBe(STICKERS.length)
})

it('has a picture for every sticker', () => {
  for (const { id } of STICKERS) expect(existsSync(`public/stickers/${id}.webp`), id).toBe(true)
})

it('ships every font, and shows it under a kind that exists', () => {
  const css = readFileSync('src/fonts.css', 'utf8')
  for (const { id, kind, family } of FONTS) {
    const name = family.split(',')[0]!.replaceAll('"', '')
    expect(css, id).toContain(`@fontsource/${name.toLowerCase().replaceAll(' ', '-')}/`)
    expect(readFileSync('CREDITS.md', 'utf8'), id).toContain(name)
    expect(FONT_KINDS.map((k) => k.id), id).toContain(kind)
  }
})

it('has only colours that can be read on the card', () => {
  const light = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((at) => {
      const c = parseInt(hex.slice(at, at + 2), 16) / 255
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
  }
  const card = light(/--milk: (#[0-9a-f]{6})/.exec(readFileSync('src/styles.css', 'utf8'))![1]!)
  for (const { id, hex } of INKS) expect((card + 0.05) / (light(hex) + 0.05), id).toBeGreaterThanOrEqual(4.5)
})
