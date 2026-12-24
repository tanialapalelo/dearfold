import type { ComponentType } from 'react'
import type { Gift } from '../../gift/types'
import { CardStep } from './card/CardStep'
import { DecorateStep } from './decorate/DecorateStep'
import { LetterStep } from './letter/LetterStep'
import { SendStep } from './send/SendStep'
import type { StepProps } from './types'
import { WrapStep } from './wrap/WrapStep'

export interface Step {
  id: string
  name: string
  title: string
  Screen: ComponentType<StepProps>
  /** Why Next is off, or null. */
  missing?: (gift: Gift) => string | null
}

export const STEPS: Step[] = [
  { id: 'card', name: 'Card', title: 'Pick a card', Screen: CardStep },
  {
    id: 'letter',
    name: 'Letter',
    title: 'Write your letter',
    Screen: LetterStep,
    missing: (gift) => (gift.letter.trim() ? null : 'Write a few words to go on.'),
  },
  { id: 'decorate', name: 'Decorate', title: 'Decorate it', Screen: DecorateStep },
  { id: 'wrap', name: 'Wrap', title: 'Wrap it', Screen: WrapStep },
  { id: 'send', name: 'Send', title: 'Ready to send', Screen: SendStep },
]

/** The step in the address, or the last one that can be reached with this gift. */
export function reachableStep(id: string, gift: Gift): number {
  const wanted = Math.max(0, STEPS.findIndex((step) => step.id === id))
  const blocked = STEPS.findIndex((step) => step.missing?.(gift))
  return blocked === -1 ? wanted : Math.min(wanted, blocked)
}
