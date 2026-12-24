import { useEffect, useRef } from 'react'
import { agePaper, paintPaper } from './papers'

/** A small square of one wrapping paper. */
export function PaperSwatch({ id }: { id: string }) {
  return <Print id={id} className="paper-swatch" width={110} height={110} />
}

/** The same paper as the lining on the inside of the cover. */
export function PaperLining({ id }: { id: string }) {
  return <Print id={id} className="paper-lining" width={270} height={360} aged />
}

function Print({ id, className, width, height, aged = false }: { id: string; className: string; width: number; height: number; aged?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scale = 2
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    paintPaper(ctx, id, width, height)
    if (aged) agePaper(ctx, width, height, 12)
  }, [id, width, height, aged])
  return <canvas ref={canvas} className={className} width={width * scale} height={height * scale} aria-hidden="true" />
}
