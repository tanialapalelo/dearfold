import { CardArt } from '../../../art/CardArt'
import { CARDS, pick } from '../../../gift/catalog'
import type { StepProps } from '../types'
import './card.css'

export function CardStep({ gift, update }: StepProps) {
  const chosen = pick(CARDS, gift.card)
  return (
    <div className="card-step">
      <div className="card-step-large">
        <CardArt id={chosen.id} alive label={`Your card: ${chosen.name}`} />
      </div>
      <div className="card-step-grid" role="radiogroup" aria-label="Cards">
        {CARDS.map((card) => (
          <label key={card.id} className="card-step-choice">
            <input type="radio" name="card" className="only-read-aloud" value={card.id}
              checked={card.id === chosen.id} onChange={() => update({ card: card.id })} />
            <span className="card-step-small" aria-hidden="true"><CardArt id={card.id} /></span>
            <span className="card-step-name">{card.name}</span>
          </label>
        ))}
      </div>
    </div>
  )
}
