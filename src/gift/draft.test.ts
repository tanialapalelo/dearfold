import { afterEach, expect, it, vi } from 'vitest'
import { clearDraft, loadDraft, saveDraft } from './draft'
import { sampleGift } from './sample'
import { emptyGift } from './types'

const store = (items = new Map<string, string>()) => ({
  getItem: (key: string) => items.get(key) ?? null,
  setItem: (key: string, value: string) => void items.set(key, value),
  removeItem: (key: string) => void items.delete(key),
})

afterEach(() => vi.unstubAllGlobals())

it('keeps an unsent gift until it is cleared', () => {
  vi.stubGlobal('localStorage', store())
  expect(loadDraft()).toEqual(emptyGift())
  expect(saveDraft(sampleGift)).toBe(true)
  expect(loadDraft()).toEqual(sampleGift)
  clearDraft()
  expect(loadDraft()).toEqual(emptyGift())
})

it('starts empty when what was stored is damaged', () => {
  vi.stubGlobal('localStorage', store(new Map([['dearfold.draft', 'nonsense']])))
  expect(loadDraft()).toEqual(emptyGift())
})

it('works when the browser stores nothing', () => {
  vi.stubGlobal('localStorage', {
    getItem: () => { throw new Error('blocked') },
    setItem: () => { throw new Error('blocked') },
    removeItem: () => { throw new Error('blocked') },
  })
  expect(loadDraft()).toEqual(emptyGift())
  expect(saveDraft(sampleGift)).toBe(false)
  expect(() => clearDraft()).not.toThrow()
})
