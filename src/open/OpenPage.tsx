import { Component, useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent, type ReactNode } from 'react'
import { CardArt } from '../art/CardArt'
import { PaperLining } from '../art/PaperSwatch'
import { Parcel } from '../art/parcel'
import { Sheet } from '../art/Sheet'
import { useSky } from '../art/useSky'
import { Tag } from '../art/Tag'
import { count, COUNTS } from '../count'
import { decodeGift } from '../gift/link'
import type { Gift } from '../gift/types'
import { SavePicture } from './SavePicture'
import { chime, isMuted, rip, setMuted, swish, wakeSound } from './sound'
import { writingTimes } from './writing'

type Phase = 'tied' | 'paper' | 'card' | 'writing' | 'read'

const isCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function OpenPage() {
  const hash = useSyncExternalStore(
    (changed) => {
      addEventListener('hashchange', changed)
      return () => removeEventListener('hashchange', changed)
    },
    () => location.hash,
  )
  const gift = useMemo(() => decodeGift(hash), [hash])
  return gift ? <Safely key={hash}><Unwrap gift={gift} /></Safely> : <Broken />
}

/** Without this, one mistake in drawing would leave the receiver with an empty page. */
class Safely extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="open-page">
        <header className="top"><a className="logo" href="/">Dearfold</a></header>
        <main className="broken">
          <h1>This letter didn’t open</h1>
          <p>The link is whole, but this browser could not draw it. Try again, or open the link in another browser.</p>
          <button type="button" className="button" onClick={() => location.reload()}>Try again</button>
        </main>
      </div>
    )
  }
}

function Broken() {
  return (
    <div className="open-page">
      <header className="top"><a className="logo" href="/">Dearfold</a></header>
      <main className="broken">
        <h1>This letter didn’t arrive whole</h1>
        <p>Part of the link is missing. Ask the person who sent it to copy the link again and send it on its own.</p>
        <a className="button" href="/">Write a letter</a>
      </main>
    </div>
  )
}

function Unwrap({ gift }: { gift: Gift }) {
  const [round, setRound] = useState(0)
  const [phase, setPhase] = useState<Phase>(gift.ribbon === 'none' ? 'paper' : 'tied')
  const [muted, setMutedState] = useState(isMuted)
  const [shown, setShown] = useState(0)
  const [stirs, setStirs] = useState(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  const parcel = useRef<Parcel>(null)
  const helper = useRef(0)
  const helpMe = useRef<HTMLButtonElement>(null)
  const quiet = useRef(muted)
  useSky(gift.paper)

  useEffect(() => {
    quiet.current = muted
  }, [muted])

  useEffect(() => {
    let live = true
    const p = new Parcel(
      canvas.current!,
      gift,
      {
        untied: () => {
          if (!quiet.current) swish()
          setPhase('paper')
        },
        tearing: () => {
          if (quiet.current) return
          rip()
          navigator.vibrate?.(7)
        },
        nudged: () => setStirs((n) => n + 1),
        opened: () => {
          clearInterval(helper.current)
          if (!quiet.current) chime()
          count('/open', 'unwrapped')
          setPhase('card')
        },
      },
      isCalm(),
    )
    parcel.current = p
    const layout = () => {
      const box = paper.current!.getBoundingClientRect()
      p.layout(innerWidth, innerHeight, { x: box.left, y: box.top, width: box.width })
    }
    layout()
    // The words inside the paper need their font before they are printed.
    void document.fonts.load('19px "Nanum Pen Script"').then(() => live && layout(), () => undefined)
    addEventListener('resize', layout)
    // Until it is touched, it moves a little from time to time.
    const stirring = setInterval(() => p.stir(), 4200)
    return () => {
      live = false
      clearInterval(stirring)
      removeEventListener('resize', layout)
      clearInterval(helper.current)
      p.destroy()
    }
  }, [gift, round])

  // The card shows for a moment, opens, and the letter writes itself.
  useEffect(() => {
    if (phase !== 'card') return
    const timer = setTimeout(() => setPhase(isCalm() ? 'read' : 'writing'), isCalm() ? 300 : 900)
    return () => clearTimeout(timer)
  }, [phase])

  useEffect(() => {
    if (phase !== 'writing') return
    const times = writingTimes(gift.letter)
    const start = performance.now() + 1500
    let count = 0
    let frame = requestAnimationFrame(function write(now) {
      while (count < times.length && now - start > times[count]!) count++
      setShown(count)
      if (count >= times.length) setPhase('read')
      else frame = requestAnimationFrame(write)
    })
    return () => cancelAnimationFrame(frame)
  }, [phase, gift])

  const press = (event: PointerEvent) => {
    wakeSound()
    const p = parcel.current!
    if (p.tied) return p.untie()
    event.currentTarget.setPointerCapture(event.pointerId)
    p.grab(event.clientX, event.clientY)
  }

  const drag = (event: PointerEvent) => {
    if (event.buttons === 0 || parcel.current!.tied) return
    const steps = event.nativeEvent.getCoalescedEvents?.() ?? []
    for (const e of steps.length ? steps : [event]) parcel.current!.pull(e.clientX, e.clientY)
  }

  const unwrapForMe = () => {
    wakeSound()
    parcel.current!.untie()
    clearInterval(helper.current)
    helper.current = window.setInterval(() => {
      // Nothing is drawn in a hidden tab, so the strips would pile up.
      if (!document.hidden) parcel.current!.tearNext()
    }, 190)
  }

  const again = () => {
    setShown(0)
    setPhase(gift.ribbon === 'none' ? 'paper' : 'tied')
    setRound(round + 1)
  }

  const wrapped = phase === 'tied' || phase === 'paper'
  const open = phase === 'writing' || phase === 'read'

  // The button that was pressed is gone in both cases. Without this, a keyboard starts at the top again.
  useEffect(() => {
    if (open) page.current?.focus({ preventScroll: true })
  }, [open])
  useEffect(() => {
    if (round > 0) helpMe.current?.focus({ preventScroll: true })
  }, [round])

  return (
    <div className={`open-page ${wrapped ? 'is-wrapped' : ''}`}>
      <header className="top">
        <a className="logo" href="/">Dearfold</a>
        <button type="button" className="button small" aria-pressed={muted} onClick={() => {
          wakeSound()
          setMuted(!muted)
          setMutedState(!muted)
        }}>
          {muted ? 'Sound off' : 'Sound on'}
        </button>
      </header>
      <main className="stage">
        <h1 className={wrapped ? 'headline' : 'headline away'}><span>You have</span> <span>a letter</span></h1>
        <div className="table">
          <Book gift={gift} open={open} alive={phase === 'paper' || phase === 'card'} closedSize={wrapped || phase === 'card'}>
            <div ref={page} className="page-scroll" tabIndex={open ? 0 : -1} role="region" aria-label="Your letter" aria-hidden={!open}>
              <Sheet gift={gift} shown={phase === 'read' ? undefined : shown} />
            </div>
          </Book>
          {wrapped && (
            <div ref={paper} className="paper-touch" data-testid="parcel" data-phase={phase} onPointerDown={press} onPointerMove={drag}
              onPointerUp={() => parcel.current!.letGo()} onPointerCancel={() => parcel.current!.letGo()}>
              <Tag key={round} gift={gift} stirs={stirs} dropped={phase === 'paper' && gift.ribbon !== 'none'} />
            </div>
          )}
          {!wrapped && <div ref={paper} className="paper-touch gone" />}
        </div>
      </main>
      <footer className="below">
        <p className="hint" role="status">
          {phase === 'tied' && 'Touch the ribbon to untie it'}
          {phase === 'paper' && 'Tear the paper: tap it, or drag across it'}
        </p>
        <div className="choices">
          {wrapped && <button ref={helpMe} type="button" className="button small" onClick={unwrapForMe}>Unwrap it for me</button>}
          {phase === 'writing' && <button type="button" className="button small" onClick={() => setPhase('read')}>Show it all</button>}
          {phase === 'read' && (
            <>
              <button type="button" className="button small" onClick={again}>Read it again</button>
              <SavePicture gift={gift} page={page} />
              <a className="button small red" href="/">Write one back</a>
            </>
          )}
        </div>
        <p className="note">
          Written by whoever sent you this link. Dearfold never asks for passwords or money.
          {COUNTS && phase === 'read' && ' We count visits, without cookies, and never see the letter.'}
        </p>
      </footer>
      <canvas ref={canvas} className="air" aria-hidden="true" />
    </div>
  )
}

/** The card. Its cover turns like a page, and the open card tilts a little when dragged. */
function Book({ gift, open, alive, closedSize, children }: { gift: Gift; open: boolean; alive: boolean; closedSize: boolean; children: React.ReactNode }) {
  const tilt = useRef<HTMLDivElement>(null)
  const from = useRef<{ x: number; y: number } | null>(null)

  const turn = (x: number, y: number) => {
    tilt.current?.style.setProperty('--tilt-y', `${x}deg`)
    tilt.current?.style.setProperty('--tilt-x', `${y}deg`)
  }
  const limit = (value: number, max: number) => Math.max(-max, Math.min(max, value))

  return (
    <div className={`book${open ? ' is-open' : ''}${closedSize ? ' is-small' : ''}`}
      onPointerDown={(e) => {
        if (open && e.pointerType !== 'touch') from.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerMove={(e) => {
        if (!from.current) return
        tilt.current?.classList.add('held')
        turn(limit((e.clientX - from.current.x) / 9, 26), limit((from.current.y - e.clientY) / 12, 14))
      }}
      onPointerUp={() => {
        from.current = null
        tilt.current?.classList.remove('held')
        turn(0, 0)
      }}
      onPointerLeave={() => {
        from.current = null
        tilt.current?.classList.remove('held')
        turn(0, 0)
      }}>
      <div ref={tilt} className="book-tilt">
        <div className="page">{children}</div>
        <div className="cover">
          <div className="cover-front"><CardArt id={gift.card} label="The front of your card" alive={alive} /></div>
          <div className="cover-back"><PaperLining id={gift.paper} /></div>
        </div>
      </div>
    </div>
  )
}
