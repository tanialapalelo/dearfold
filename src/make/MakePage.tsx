import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useSky } from '../art/useSky'
import { COUNTS } from '../count'
import { clearDraft, loadDraft, onOtherTab, saveDraft } from '../gift/draft'
import { emptyGift, type Gift } from '../gift/types'
import { reachableStep, STEPS } from './steps'

export function MakePage() {
  const [gift, setGift] = useState<Gift>(loadDraft)
  const [saved, setSaved] = useState(true)
  const [letters, setLetters] = useState(1)
  const current = useRef(letters)
  const asking = useRef<HTMLDialogElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
  // The step is in the address, so the Back button of the browser works too.
  const hash = useSyncExternalStore(
    (changed) => {
      addEventListener('hashchange', changed)
      return () => removeEventListener('hashchange', changed)
    },
    () => location.hash.slice(1),
  )
  const at = reachableStep(hash, gift)
  const step = STEPS[at]!
  const missing = step.missing?.(gift) ?? null

  useSky(gift.paper)

  // Two tabs share one draft: without this, the older one would write over the newer.
  useEffect(() => onOtherTab(setGift), [])

  const update = (change: Partial<Gift>) => {
    // A step that tidies up as it goes away must not bring a deleted letter back.
    if (letters !== current.current) return
    const next = { ...gift, ...change }
    setGift(next)
    setSaved(saveDraft(next))
  }

  const go = (index: number) => {
    location.assign(`#${STEPS[index]!.id}`)
  }

  useEffect(() => {
    scrollTo(0, 0)
    if (hash) title.current?.focus({ preventScroll: true })
  }, [at, hash])

  return (
    <div className="make-page">
      <header className="top">
        <a className="logo" href="/">Dearfold</a>
        <nav aria-label="Steps">
          <ol className="steps">
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button type="button" aria-current={i === at ? 'step' : undefined}
                  disabled={reachableStep(s.id, gift) !== i} onClick={() => go(i)}>
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>
      <main className={`step step-${step.id}`}>
        <h1 ref={title} tabIndex={-1}>{step.title}</h1>
        {/* After "Start over" a step forgets what it was showing, such as the kind of cards. */}
        <step.Screen key={letters} gift={gift} update={update} />
        {COUNTS && at === 0 && <p className="note visits">We count visits, without cookies. What you write is never sent to us.</p>}
      </main>
      <footer className="bar">
        {at > 0 && <button type="button" className="button" onClick={() => go(at - 1)}>Back</button>}
        <button type="button" className="quiet" onClick={() => asking.current?.showModal()}>Start over</button>
        <p className="bar-note" role="status">
          {missing ?? (saved ? '' : 'This browser can’t keep a draft. Finish before you close the page.')}
        </p>
        {at < STEPS.length - 1 && (
          <button type="button" className="button red next" disabled={missing !== null} onClick={() => go(at + 1)}>Next</button>
        )}
      </footer>
      <dialog ref={asking} aria-labelledby="start-over">
        <h2 id="start-over">Start over?</h2>
        <p>Your letter and everything on it will be deleted from this browser.</p>
        <div className="choices">
          <button type="button" className="button" onClick={() => asking.current?.close()}>Keep it</button>
          <button type="button" className="button red" onClick={() => {
            clearDraft()
            setGift(emptyGift())
            current.current = letters + 1
            setLetters(letters + 1)
            asking.current?.close()
            go(0)
          }}>Delete it</button>
        </div>
      </dialog>
    </div>
  )
}
