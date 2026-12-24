import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { FONTS, INKS, pick, STICKERS } from '../gift/catalog'
import { SHEET, type Gift, type Spot } from '../gift/types'

const WET = 5

/** Style for anything placed on the sheet. */
export const placed = (spot: Spot): CSSProperties => ({
  left: spot.x,
  top: spot.y,
  transform: `translate(-50%, -50%) rotate(${spot.turn}deg)`,
})

export function letterStyle(gift: Pick<Gift, 'font' | 'ink'>): CSSProperties {
  const font = pick(FONTS, gift.font)
  return { fontFamily: font.family, fontSize: font.size, lineHeight: font.line, color: pick(INKS, gift.ink).hex }
}

/**
 * The inside of the card. It is always laid out SHEET.width units wide and then
 * scaled, so lines break in the same places on every screen and stickers stay
 * on the same words.
 *
 * `children` replaces the letter text, for example with a text field.
 * `shown` limits how many characters are visible; the space stays the same.
 */
export function Sheet({ gift, shown, children, overlay }: { gift: Gift; shown?: number; children?: ReactNode; overlay?: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ scale: 1, height: SHEET.height as number })

  useLayoutEffect(() => {
    const measure = () => {
      if (!outer.current || !inner.current) return
      setSize({ scale: outer.current.clientWidth / SHEET.width, height: inner.current.offsetHeight })
    }
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(outer.current!)
    watch.observe(inner.current!)
    return () => watch.disconnect()
  }, [])

  const lowest = Math.max(0, ...[...gift.stickers, ...gift.texts].map((s) => s.y + s.size / 2 + 12))
  const text = gift.letter
  const all = shown === undefined || shown >= text.length
  // The newest letters are still drying.
  let wetFrom = Math.max(0, (shown ?? 0) - WET)
  if (/[\uDC00-\uDFFF]/.test(text[wetFrom] ?? '')) wetFrom--

  return (
    <div ref={outer} className="sheet" style={{ height: size.height * size.scale }}>
      <div
        ref={inner}
        className="sheet-page"
        style={{ width: SHEET.width, minHeight: Math.max(SHEET.height, lowest), transform: `scale(${size.scale})` }}
      >
        {children ?? (
          <>
            <p className="letter-text" style={letterStyle(gift)} aria-hidden={!all}>
              {all ? text : text.slice(0, wetFrom)}
              {!all && [...text.slice(wetFrom, shown)].map((letter, i, wet) => (
                <span key={i} style={{ opacity: (wet.length - i) / (WET + 1) }}>{letter}</span>
              ))}
              {!all && <span className="unwritten">{text.slice(shown)}</span>}
            </p>
            {!all && <p className="only-read-aloud">{text}</p>}
          </>
        )}
        {overlay ?? (
          <div className={all ? 'decorations' : 'decorations waiting'}>
            {gift.stickers.map((s, i) => (
              <Sticker key={i} id={s.id} style={{ ...placed(s), width: s.size }} />
            ))}
            {gift.texts.map((t, i) => (
              <span key={i} className="added-text" style={{ ...letterStyle(gift), ...placed(t), fontSize: t.size, lineHeight: 1.1 }}>
                {t.text}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/** A die-cut sticker. An ID this version does not know is left out. */
export function Sticker({ id, style }: { id: string; style?: CSSProperties }) {
  const sticker = STICKERS.find((s) => s.id === id)
  if (!sticker) return null
  return <img className="sticker" src={`/stickers/${sticker.id}.webp`} alt={sticker.name} style={style} draggable={false} />
}
