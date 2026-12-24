import { decodeGift, encodeGift } from './link'
import { emptyGift, type Gift } from './types'

/** The unsent gift, kept in this browser only, in the same form as in a link. */
const KEY = 'dearfold.draft'

export function loadDraft(): Gift {
  try {
    return decodeGift(localStorage.getItem(KEY) ?? '') ?? emptyGift()
  } catch {
    return emptyGift()
  }
}

/** False when the browser refuses to store it, for example in a private window. */
export function saveDraft(gift: Gift): boolean {
  try {
    localStorage.setItem(KEY, encodeGift(gift))
    return true
  } catch {
    return false
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored either.
  }
}
