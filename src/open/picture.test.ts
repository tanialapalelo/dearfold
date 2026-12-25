import { expect, it } from 'vitest'
import { SHEET } from '../gift/types'
import { frame, toLines, wayToSave } from './picture'

const at = (text: string, left: number, top: number) => ({ text, box: { left, top, height: 20 } })

it('puts characters back into lines', () => {
  expect(toLines([at('H', 0, 0), at('i', 9, 0), at(' ', 15, 0), at('y', 0, 30), at('o', 8, 30)])).toEqual([
    { text: 'Hi', left: 0, top: 0 },
    { text: 'yo', left: 0, top: 30 },
  ])
})

it('keeps empty lines empty and small height differences on one line', () => {
  expect(toLines([at('a', 0, 0), { text: '\n', box: null }, { text: '\n', box: null }, at('b', 0, 60), at('😀', 9, 58)])).toEqual([
    { text: 'a', left: 0, top: 0 },
    { text: 'b😀', left: 0, top: 60 },
  ])
})

it('keeps the parts of a joined emoji together', () => {
  expect(toLines([at('👩', 4, 0), { text: '\u200d', box: null }, at('👧', 4, 0)])).toEqual([{ text: '👩\u200d👧', left: 4, top: 0 }])
})

it('fills a phone screen, and grows for a long letter up to a limit', () => {
  expect(frame(SHEET.height)).toMatchObject({ width: 1080, height: 1920 })
  expect(frame(SHEET.maxHeight).height).toBeGreaterThan(1920)
  const huge = frame(40_000)
  expect(huge.height).toBeLessThanOrEqual(8000)
  expect(huge.y + 40_000 * huge.scale).toBeLessThan(huge.height)
})

it('downloads on a computer, shares on a phone, and shows the picture where neither works', () => {
  expect([wayToSave(false, true), wayToSave(true, true), wayToSave(true, false)]).toEqual(['download', 'share', 'show'])
})
