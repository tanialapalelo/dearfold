import { useEffect, useMemo, useRef, useState } from 'react'
import { WrappedGift } from '../../../art/WrappedGift'
import { count } from '../../../count'
import type { StepProps } from '../types'
import { checkedLink, isLongLink, isShareCancelled, shareMessage } from './send'
import './send.css'

/** How long a button says "Copied" before it goes back. */
const COPIED_FOR = 2000

type Which = 'link' | 'message'

export function SendStep({ gift }: StepProps) {
  const link = useMemo(() => checkedLink(gift, location.origin), [gift])
  const message = link ? shareMessage(link) : ''
  const linkField = useRef<HTMLTextAreaElement>(null)
  const messageField = useRef<HTMLTextAreaElement>(null)
  const [copied, setCopied] = useState<Which | null>(null)
  const [help, setHelp] = useState('')
  const counted = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  if (!link) {
    return (
      <p className="send-broken" role="alert">
        The link for this letter didn’t come out right, so there is nothing to send. Go back a step and try again.
      </p>
    )
  }

  // Once per visit to this step, and only the fact that something was sent.
  const sent = () => {
    if (counted.current) return
    counted.current = true
    count('/', 'sent')
  }

  const copy = async (which: Which) => {
    const field = (which === 'link' ? linkField : messageField).current!
    try {
      await navigator.clipboard.writeText(field.value)
    } catch {
      field.focus()
      field.select()
      setCopied(null)
      setHelp('Your browser won’t let us copy. The text is selected: copy it by hand.')
      return
    }
    setHelp('')
    setCopied(which)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), COPIED_FOR)
    sent()
  }

  const share = async () => {
    try {
      await navigator.share({ text: message })
    } catch (error) {
      if (!isShareCancelled(error)) setHelp('Sharing didn’t work. Copy the link instead.')
      return
    }
    setHelp('')
    sent()
  }

  const canShare = typeof navigator.share === 'function'

  return (
    <div className="send-step">
      <div className="send-gift">
        <WrappedGift gift={gift} />
      </div>
      <div className="send-tools">
        <label className="send-field">
          <span className="send-label">Link</span>
          <textarea ref={linkField} readOnly rows={3} value={link} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <div className="send-row">
          <button type="button" className="button red" onClick={() => copy('link')}>
            {copied === 'link' ? 'Link copied' : 'Copy link'}
          </button>
          {canShare && <button type="button" className="button" onClick={share}>Share</button>}
        </div>
        <label className="send-field">
          <span className="send-label">Message</span>
          <textarea ref={messageField} readOnly rows={4} value={message} onFocus={(e) => e.currentTarget.select()} />
        </label>
        <div className="send-row">
          <button type="button" className="button" onClick={() => copy('message')}>
            {copied === 'message' ? 'Message copied' : 'Copy message'}
          </button>
          <a className="button" href={link} target="_blank" rel="noopener">Try opening it</a>
        </div>
        <p className="send-help" role="status">
          {help || (copied === 'link' ? 'Link copied.' : copied === 'message' ? 'Message copied.' : '')}
        </p>
        {isLongLink(link) && (
          <p className="note">This is a long link. Some apps cut long links, so ask them to tell you if it doesn’t open.</p>
        )}
        <p className="note">
          Anyone with this link can read the letter. The link stays in the browser history of anyone who opens it, and a
          letter that is sent can’t be taken back.
        </p>
      </div>
    </div>
  )
}
