import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { Sheet, Sticker, letterStyle, placed } from '../../../art/Sheet'
import { pick, STICKER_GROUPS, STICKERS } from '../../../gift/catalog'
import { LIMITS, SHEET, type Spot } from '../../../gift/types'
import type { StepProps } from '../types'
import { canAdd, keepInside, move, resize, startSpot, turn, type Kind } from './place'
import './decorate.css'

/** The sheet's padding above and below the letter, see `.sheet-page`. */
const PAGE_PADDING = 72
/** Touch area of a thing on the sheet, in sheet units: the sheet is shown smaller than that. */
const TOUCH = 56

interface Chosen {
  kind: Kind
  index: number
}

const isEmpty = (text: string) => text.trim() === ''
const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index)
const replaceAt = <T,>(list: T[], index: number, item: T) => list.map((old, i) => (i === index ? item : old))

export function DecorateStep({ gift, update }: StepProps) {
  const wrap = useRef<HTMLDivElement>(null)
  const [chosen, setChosen] = useState<Chosen | null>(null)
  const [groupId, setGroupId] = useState(STICKER_GROUPS[0]!.id)
  const drag = useRef<{ x: number; y: number; scale: number; from: Spot; on: Element } | null>(null)

  // Handlers and the clean-up at the end read the newest gift.
  const latest = useRef({ gift, update })
  useEffect(() => {
    latest.current = { gift, update }
  })

  // A text that was left empty is not a text: it is removed when the step is left, or comes back from a reload.
  useEffect(() => {
    const dropEmpty = () => {
      const { gift, update } = latest.current
      if (gift.texts.some((t) => isEmpty(t.text))) update({ texts: gift.texts.filter((t) => !isEmpty(t.text)) })
    }
    dropEmpty()
    return dropEmpty
  }, [])

  /** The sheet is as tall as the letter, but never shorter or taller than the sheet may be. */
  const sheetHeight = () => {
    const letter = wrap.current?.querySelector<HTMLElement>('.letter-text')
    return Math.min(SHEET.maxHeight, Math.max(SHEET.height, (letter?.offsetHeight ?? 0) + PAGE_PADDING))
  }

  const list = (kind: Kind) => (kind === 'sticker' ? gift.stickers : gift.texts)
  const spotOf = (c: Chosen): Spot | undefined => list(c.kind)[c.index]
  const selected = chosen && spotOf(chosen) ? chosen : null

  const change = (c: Chosen, spot: Spot) => {
    if (c.kind === 'sticker') update({ stickers: replaceAt(gift.stickers, c.index, { ...gift.stickers[c.index]!, ...spot }) })
    else update({ texts: replaceAt(gift.texts, c.index, { ...gift.texts[c.index]!, ...spot }) })
  }

  /** Selects something else, or nothing. The text being left is removed if it is empty. */
  const choose = (next: Chosen | null) => {
    if (next && selected && next.kind === selected.kind && next.index === selected.index) return
    if (selected?.kind === 'text' && isEmpty(gift.texts[selected.index]!.text)) {
      update({ texts: without(gift.texts, selected.index) })
      setChosen(next && next.kind === 'text' && next.index > selected.index ? { ...next, index: next.index - 1 } : next)
      return
    }
    setChosen(next)
  }

  const addSticker = (id: string) => {
    if (!canAdd('sticker', gift.stickers.length)) return
    const added = { id, ...startSpot('sticker', gift.stickers.length, sheetHeight()) }
    if (selected?.kind === 'text' && isEmpty(gift.texts[selected.index]!.text)) {
      update({ stickers: [...gift.stickers, added], texts: without(gift.texts, selected.index) })
    } else {
      update({ stickers: [...gift.stickers, added] })
    }
    setChosen({ kind: 'sticker', index: gift.stickers.length })
  }

  const addText = () => {
    if (!canAdd('text', gift.texts.length)) return
    const added = { text: '', ...startSpot('text', gift.texts.length, sheetHeight()) }
    const kept = selected?.kind === 'text' && isEmpty(gift.texts[selected.index]!.text) ? without(gift.texts, selected.index) : gift.texts
    update({ texts: [...kept, added] })
    setChosen({ kind: 'text', index: kept.length })
  }

  const remove = () => {
    if (!selected) return
    update(selected.kind === 'sticker' ? { stickers: without(gift.stickers, selected.index) } : { texts: without(gift.texts, selected.index) })
    setChosen(null)
  }

  const nudge = (event: KeyboardEvent, c: Chosen) => {
    const by = event.shiftKey ? 10 : 1
    const steps: Record<string, [number, number]> = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }
    const step = steps[event.key]
    if (!step || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    change(c, move(spotOf(c)!, c.kind, step[0], step[1], sheetHeight()))
  }

  const startDrag = (event: PointerEvent<HTMLButtonElement>, c: Chosen) => {
    if (event.button !== 0) return
    choose(c)
    const sheet = wrap.current!.querySelector('.sheet')!.getBoundingClientRect()
    drag.current = { x: event.clientX, y: event.clientY, scale: sheet.width / SHEET.width, from: spotOf(c)!, on: event.currentTarget }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const dragTo = (event: PointerEvent<HTMLButtonElement>, c: Chosen) => {
    const d = drag.current
    // The end of a drag is missed when the thing went away under it.
    if (event.buttons === 0) drag.current = null
    if (!d || event.buttons === 0 || d.on !== event.currentTarget) return
    const dx = (event.clientX - d.x) / d.scale
    const dy = (event.clientY - d.y) / d.scale
    change(c, move(d.from, c.kind, dx, dy, sheetHeight()))
  }

  const stopDrag = () => {
    drag.current = null
  }

  const group = pick(STICKER_GROUPS, groupId)
  const here = (c: Chosen) => selected?.kind === c.kind && selected.index === c.index
  const spot = selected ? spotOf(selected)! : null
  const tooMany = (kind: Kind) => !canAdd(kind, list(kind).length)

  const overlay = (
    <div
      className="decorate-overlay"
      onPointerDown={(event) => { if (event.target === event.currentTarget) choose(null) }}
    >
      {gift.stickers.map((s, i) => {
        const c: Chosen = { kind: 'sticker', index: i }
        const name = STICKERS.find((x) => x.id === s.id)?.name ?? 'Sticker'
        return (
          <button key={i} type="button" className="decorate-item" aria-pressed={here(c)} aria-label={`${name} on the letter`}
            style={{ ...placed(s), width: Math.max(s.size, TOUCH), height: Math.max(s.size, TOUCH) }}
            onPointerDown={(e) => startDrag(e, c)} onPointerMove={(e) => dragTo(e, c)}
            onPointerUp={stopDrag} onPointerCancel={stopDrag}
            onClick={() => choose(c)} onKeyDown={(e) => nudge(e, c)}>
            <Sticker id={s.id} style={{ width: s.size }} />
          </button>
        )
      })}
      {gift.texts.map((t, i) => {
        const c: Chosen = { kind: 'text', index: i }
        return (
          <button key={i} type="button" className="decorate-item" aria-pressed={here(c)} aria-label={`Text: ${t.text}`}
            style={{ ...placed(t), minWidth: TOUCH, minHeight: TOUCH }}
            onPointerDown={(e) => startDrag(e, c)} onPointerMove={(e) => dragTo(e, c)}
            onPointerUp={stopDrag} onPointerCancel={stopDrag}
            onClick={() => choose(c)} onKeyDown={(e) => nudge(e, c)}>
            <span className="added-text" style={{ ...letterStyle(gift), fontSize: t.size, lineHeight: 1.1 }}>
              {t.text || <span className="decorate-empty">Your text</span>}
            </span>
          </button>
        )
      })}
    </div>
  )

  return (
    <div className="decorate-step">
      <div ref={wrap}>
        <Sheet gift={gift} overlay={overlay} />
      </div>
      <div className="decorate-tools">
        <div className="decorate-stickers">
          <div className="kinds" role="group" aria-label="Kinds of stickers">
            {STICKER_GROUPS.map((g) => (
              <button key={g.id} type="button" className="kind" aria-pressed={g.id === group.id} onClick={() => setGroupId(g.id)}>
                {g.name}
              </button>
            ))}
          </div>
          <div key={group.id} role="group" aria-label={group.name} className="decorate-grid">
            {group.stickers.map((s) => (
              <button key={s.id} type="button" className="decorate-add" aria-label={`Add ${s.name}`}
                disabled={tooMany('sticker')} onClick={() => addSticker(s.id)}>
                <Sticker id={s.id} />
              </button>
            ))}
          </div>
        </div>
        {tooMany('sticker') && (
          <p className="note">That is {LIMITS.stickers} stickers, the most a letter can hold. Delete one to add another.</p>
        )}
        <div>
          <button type="button" className="button" disabled={tooMany('text')} onClick={addText}>Add text</button>
        </div>
        {tooMany('text') && (
          <p className="note">That is {LIMITS.texts} texts, the most a letter can hold. Delete one to add another.</p>
        )}

        {selected && spot ? (
          <div className="decorate-selected" role="group" aria-label="The selected one">
            {selected.kind === 'text' && (
              <label className="decorate-text">
                Text
                <input type="text" autoFocus maxLength={LIMITS.text} value={gift.texts[selected.index]!.text}
                  onChange={(e) => update({ texts: replaceAt(gift.texts, selected.index, { ...gift.texts[selected.index]!, text: e.target.value }) })} />
              </label>
            )}
            <div className="choices">
              <button type="button" className="button small" disabled={spot.size >= keepInside({ ...spot, size: 999 }, selected.kind, 0).size}
                onClick={() => change(selected, resize(spot, selected.kind, 1))}>Bigger</button>
              <button type="button" className="button small" disabled={spot.size <= keepInside({ ...spot, size: 0 }, selected.kind, 0).size}
                onClick={() => change(selected, resize(spot, selected.kind, -1))}>Smaller</button>
              <button type="button" className="button small" onClick={() => change(selected, turn(spot, -1))}>Turn left</button>
              <button type="button" className="button small" onClick={() => change(selected, turn(spot, 1))}>Turn right</button>
              <button type="button" className="button small" onClick={remove}>Delete</button>
            </div>
            <p className="note">Drag it on the letter, or use the arrow keys. Shift makes bigger steps.</p>
          </div>
        ) : (
          <p className="note">Tap a sticker to put it on the letter. Tap one on the letter to move it. You can skip this step.</p>
        )}
      </div>
    </div>
  )
}
