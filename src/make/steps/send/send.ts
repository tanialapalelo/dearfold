import { decodeGift, giftUrl, LONG_LINK } from '../../../gift/link'
import type { Gift } from '../../../gift/types'

/** The link for this gift, or null when reading it back does not give the same letter. */
export function checkedLink(gift: Gift, origin: string): string | null {
  const link = giftUrl(gift, origin)
  const back = decodeGift(new URL(link).hash)
  return back && JSON.stringify(back) === JSON.stringify(roundTrip(gift)) ? link : null
}

/** What a link keeps of a gift: positions are whole numbers. */
function roundTrip(gift: Gift): Gift {
  const spot = <T extends { x: number; y: number; size: number; turn: number }>(s: T): T => ({
    ...s,
    x: Math.round(s.x),
    y: Math.round(s.y),
    size: Math.round(s.size),
    turn: Math.round(s.turn),
  })
  return { ...gift, stickers: gift.stickers.map(spot), texts: gift.texts.map(spot) }
}

export function shareMessage(link: string): string {
  return `I wrapped a letter for you. Untie the ribbon to read it: ${link}`
}

export function isLongLink(link: string): boolean {
  return link.length > LONG_LINK
}

/** Closing the share menu is not a failure. */
export function isShareCancelled(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
