import { expect, it } from 'vitest'
import { sampleGift } from '../../gift/sample'
import { emptyGift } from '../../gift/types'
import { reachableStep, STEPS } from './index'

it('goes to the step in the address', () => {
  expect(reachableStep('wrap', sampleGift)).toBe(3)
  expect(reachableStep('', sampleGift)).toBe(0)
  expect(reachableStep('nonsense', sampleGift)).toBe(0)
})

it('does not go past an empty letter', () => {
  expect(reachableStep('send', emptyGift())).toBe(1)
  expect(reachableStep('send', { ...emptyGift(), letter: '  \n ' })).toBe(1)
  expect(STEPS[1]!.missing!(emptyGift())).toBe('Write a few words to go on.')
})
