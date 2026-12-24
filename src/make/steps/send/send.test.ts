import { expect, it } from 'vitest'
import { LONG_LINK } from '../../../gift/link'
import { sampleGift } from '../../../gift/sample'
import { checkedLink, isLongLink, isShareCancelled, shareMessage } from './send'

const origin = 'https://example.test'

it('gives the link for a gift that reads back the same', () => {
  const link = checkedLink(sampleGift, origin)
  expect(link).toMatch(/^https:\/\/example\.test\/open#1\./)
})

it('gives no link when the link would not open', () => {
  const tooMuch = { ...sampleGift, letter: 'x'.repeat(100_000) }
  expect(checkedLink(tooMuch, origin)).toBeNull()
})

it('ends the message with the link', () => {
  const message = shareMessage('https://example.test/open#1.abc')
  expect(message.endsWith('https://example.test/open#1.abc')).toBe(true)
})

it('knows a long link', () => {
  expect(isLongLink('x'.repeat(LONG_LINK))).toBe(false)
  expect(isLongLink('x'.repeat(LONG_LINK + 1))).toBe(true)
})

it('knows when the share menu was only closed', () => {
  expect(isShareCancelled(new DOMException('closed', 'AbortError'))).toBe(true)
  expect(isShareCancelled(new DOMException('no', 'NotAllowedError'))).toBe(false)
  expect(isShareCancelled('nope')).toBe(false)
})
