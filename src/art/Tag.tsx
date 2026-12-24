import { useEffect, useRef } from 'react'
import type { Gift } from '../gift/types'

/** A paper tag on a string. It swings like a pendulum when it is touched, and each time `stirs` goes up. */
export function Tag({ gift, dropped = false, stirs = 0 }: { gift: Pick<Gift, 'to' | 'from' | 'ribbon'>; dropped?: boolean; stirs?: number }) {
  const arm = useRef<HTMLDivElement>(null)
  const swing = useRef({ angle: 0, speed: 0, frame: 0, last: 0 })

  const push = (speed: number) => {
    const s = swing.current
    s.speed += speed
    if (s.frame || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    s.last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.03, (now - s.last) / 1000)
      s.last = now
      s.speed += (-52 * s.angle - 2.1 * s.speed) * dt
      s.angle += s.speed * dt
      arm.current?.style.setProperty('--swing', `${s.angle * 57}deg`)
      s.frame = Math.abs(s.angle) + Math.abs(s.speed) > 0.004 ? requestAnimationFrame(step) : 0
    }
    s.frame = requestAnimationFrame(step)
  }

  useEffect(() => {
    const s = swing.current
    push(2.2)
    return () => {
      cancelAnimationFrame(s.frame)
      s.frame = 0
    }
  }, [])

  useEffect(() => {
    if (stirs) push(stirs % 2 ? 1.9 : -1.9)
  }, [stirs])

  if (!gift.to.trim() && !gift.from.trim()) return null
  return (
    <div ref={arm} className={`tag-arm${gift.ribbon === 'none' ? ' taped' : ''}${dropped ? ' dropped' : ''}`}
      onPointerEnter={(e) => push(e.movementX < 0 ? 2.6 : -2.6)} onPointerDown={() => push(-3.2)}>
      <span className="tag-string" />
      <div className="tag">
        {gift.to.trim() && <span>for {gift.to}</span>}
        {gift.from.trim() && <span>from {gift.from}</span>}
      </div>
    </div>
  )
}
