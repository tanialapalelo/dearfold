import { useLayoutEffect, useRef, useState } from 'react'
import { Sheet, letterStyle } from '../../../art/Sheet'
import { FONT_KINDS, FONTS, INKS, pick } from '../../../gift/catalog'
import { LIMITS, SHEET } from '../../../gift/types'
import type { StepProps } from '../types'
import './letter.css'

// The sheet's padding above and below the text, see `.sheet-page`.
const PAGE_PADDING = 72

export function LetterStep({ gift, update }: StepProps) {
  const field = useRef<HTMLTextAreaElement>(null)
  const font = pick(FONTS, gift.font)
  const ink = pick(INKS, gift.ink)
  const [kind, setKind] = useState(font.kind)

  // The field is as tall as its text, so it never has a scrollbar of its own.
  useLayoutEffect(() => {
    const grow = () => {
      const el = field.current
      if (!el) return
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }
    grow()
    void document.fonts.ready.then(grow)
  }, [gift.letter, gift.font])

  return (
    <div className="letter-step">
      <Sheet gift={gift}>
        <textarea
          ref={field}
          className="letter-step-field"
          aria-label="Your letter"
          placeholder="Dear you, …"
          maxLength={LIMITS.letter}
          value={gift.letter}
          style={{ ...letterStyle(gift), minHeight: SHEET.height - PAGE_PADDING }}
          onChange={(e) => update({ letter: e.target.value })}
        />
      </Sheet>
      <div className="letter-step-tools">
        <p className="letter-step-count note">
          {gift.letter.length.toLocaleString('en-US')} of {LIMITS.letter.toLocaleString('en-US')}
        </p>
        <div className="kinds" role="group" aria-label="Kinds of fonts">
          {FONT_KINDS.map((k) => (
            <button key={k.id} type="button" className="kind" aria-pressed={k.id === kind} onClick={() => setKind(k.id)}>
              {k.name}
            </button>
          ))}
        </div>
        <div className="letter-step-fonts" role="radiogroup" aria-label="Font">
          {FONTS.filter((f) => f.kind === kind).map((f) => (
            <label key={f.id} className="letter-step-choice">
              <input type="radio" name="font" className="only-read-aloud" value={f.id}
                checked={f.id === font.id} onChange={() => update({ font: f.id })} />
              <span className="letter-step-font" style={{ fontFamily: f.family }}>{f.name}</span>
            </label>
          ))}
        </div>
        <p className="letter-step-ink-name">Colour: <b>{ink.name}</b></p>
        <div className="letter-step-inks" role="radiogroup" aria-label="Colour">
          {INKS.map((i) => (
            <label key={i.id} className="letter-step-choice" title={i.name}>
              <input type="radio" name="ink" className="only-read-aloud" value={i.id}
                checked={i.id === ink.id} onChange={() => update({ ink: i.id })} />
              <span className="letter-step-ink">
                <span className="letter-step-dot" style={{ background: i.hex }} />
                <span className="only-read-aloud">{i.name}</span>
              </span>
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}
