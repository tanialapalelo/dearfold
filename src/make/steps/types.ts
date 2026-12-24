import type { Gift } from '../../gift/types'

export interface StepProps {
  gift: Gift
  /** Changes some parts of the gift. The draft saves itself. */
  update: (change: Partial<Gift>) => void
}
