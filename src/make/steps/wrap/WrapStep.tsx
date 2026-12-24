import { useEffect, useState } from 'react'
import { PaperSwatch } from '../../../art/PaperSwatch'
import { WrappedGift } from '../../../art/WrappedGift'
import { PAPERS, RIBBON_COLORS, RIBBONS, TAPES, pick, type Choice } from '../../../gift/catalog'
import { LIMITS, type Gift } from '../../../gift/types'
import type { StepProps } from '../types'
import './wrap.css'

/** How long the gift waits for the next key before it draws the words inside again. */
const REDRAW_AFTER = 300

/** The words inside, a moment after the last key, so drawing them never holds back typing. */
function useSettled(value: string): string {
  const [settled, setSettled] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), REDRAW_AFTER)
    return () => clearTimeout(timer)
  }, [value])
  return settled
}

interface PillsProps {
  label: string
  name: string
  list: readonly Choice[]
  chosen: Choice
  change: (id: string) => void
  off?: boolean
}

function Pills({ label, name, list, chosen, change, off = false }: PillsProps) {
  return (
    <fieldset className="wrap-group" disabled={off}>
      <legend>{label}</legend>
      <div className="wrap-pills">
        {list.map((c) => (
          <label key={c.id} className="wrap-choice">
            <input type="radio" name={name} className="only-read-aloud" value={c.id}
              checked={c.id === chosen.id} onChange={() => change(c.id)} />
            <span className="wrap-pill">{c.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export function WrapStep({ gift, update }: StepProps) {
  const paper = pick(PAPERS, gift.paper)
  const ribbon = pick(RIBBONS, gift.ribbon)
  const color = pick(RIBBON_COLORS, gift.ribbonColor)
  const tape = pick(TAPES, gift.tape)
  const settled = useSettled(gift.inside)
  const shown: Gift = { ...gift, inside: settled }
  const noRibbon = ribbon.id === 'none'

  return (
    <div className="wrap-step">
      <div className="wrap-gift">
        <WrappedGift gift={shown} />
      </div>
      <div className="wrap-tools">
        <fieldset className="wrap-group">
          <legend>Paper</legend>
          <div className="wrap-papers">
            {PAPERS.map((p) => (
              <label key={p.id} className="wrap-choice wrap-paper">
                <input type="radio" name="paper" className="only-read-aloud" value={p.id}
                  checked={p.id === paper.id} onChange={() => update({ paper: p.id })} />
                <span className="wrap-swatch"><PaperSwatch id={p.id} /></span>
                <span className="wrap-name">{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <Pills label="Ribbon" name="ribbon" list={RIBBONS} chosen={ribbon} change={(id) => update({ ribbon: id })} />
        <Pills label="Ribbon colour" name="ribbon-colour" list={RIBBON_COLORS} chosen={color}
          change={(id) => update({ ribbonColor: id })} off={noRibbon} />
        {noRibbon && <p className="note">Pick a ribbon to choose its colour.</p>}
        <Pills label="Tape" name="tape" list={TAPES} chosen={tape} change={(id) => update({ tape: id })} />
        <label className="wrap-field">
          <span className="wrap-label">Printed inside the paper</span>
          <input type="text" maxLength={LIMITS.inside} value={gift.inside} autoComplete="off"
            aria-describedby="wrap-inside-note" onChange={(e) => update({ inside: e.target.value })} />
          <span id="wrap-inside-note" className="note">Shows on the inside when the paper is torn. You can leave it empty.</span>
        </label>
        <fieldset className="wrap-group">
          <legend>Tag</legend>
          <div className="wrap-names">
            <label className="wrap-field">
              <span className="wrap-label">For</span>
              <input type="text" maxLength={LIMITS.name} value={gift.to} autoComplete="off"
                onChange={(e) => update({ to: e.target.value })} />
            </label>
            <label className="wrap-field">
              <span className="wrap-label">From</span>
              <input type="text" maxLength={LIMITS.name} value={gift.from} autoComplete="off"
                onChange={(e) => update({ from: e.target.value })} />
            </label>
          </div>
        </fieldset>
      </div>
    </div>
  )
}
