import { useEffect, useRef } from 'react'
import type { Gift } from '../gift/types'
import { Parcel, PARCEL } from './parcel'
import { Tag } from './Tag'

/** Room around the parcel for its shadow and the bow, as a share of its width. */
const MARGIN = 0.12

/** The wrapped gift as a picture, for the Wrap and Send steps. It fills the width it gets. */
export function WrappedGift({ gift }: { gift: Gift }) {
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const { paper, ribbon, ribbonColor, tape, inside } = gift

  useEffect(() => {
    const parcel = new Parcel(canvas.current!, { paper, ribbon, ribbonColor, tape, inside })
    const layout = () => {
      const width = box.current!.clientWidth
      const m = width * MARGIN
      parcel.layout(width + m * 2, (width * PARCEL.height) / PARCEL.width + m * 2, { x: m, y: m, width })
    }
    layout()
    parcel.shine()
    const watch = new ResizeObserver(layout)
    watch.observe(box.current!)
    return () => {
      watch.disconnect()
      parcel.destroy()
    }
  }, [paper, ribbon, ribbonColor, tape, inside])

  return (
    <div ref={box} className="wrapped-gift" role="img" aria-label="Your wrapped gift">
      <canvas ref={canvas} />
      <Tag gift={gift} />
    </div>
  )
}
