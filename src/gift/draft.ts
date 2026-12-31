import { decodeGift, encodeGift } from './link'
import { emptyGift, LIMITS, type Gift } from './types'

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
    localStorage.setItem(KEY, encodeGift(withinLimits(gift)))
    return true
  } catch {
    return false
  }
}

/**
 * While a word is being composed, for example in Japanese or on some phone
 * keyboards, a field can hold more than its maxlength. A draft that is too long
 * would be refused when it is loaded.
 */
const withinLimits = (gift: Gift): Gift => ({
  ...gift,
  letter: gift.letter.slice(0, LIMITS.letter),
  inside: gift.inside.slice(0, LIMITS.inside),
  to: gift.to.slice(0, LIMITS.name),
  from: gift.from.slice(0, LIMITS.name),
  texts: gift.texts.map((t) => ({ ...t, text: t.text.slice(0, LIMITS.text) })),
})

/** Calls back when another tab changed or deleted the draft. Returns how to stop. */
export function onOtherTab(changed: (gift: Gift) => void): () => void {
  const listen = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null) changed(loadDraft())
  }
  addEventListener('storage', listen)
  return () => removeEventListener('storage', listen)
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored either.
  }
}
