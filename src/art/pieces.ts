import { randomFrom } from './random'

export type Point = readonly [number, number]

export interface Piece {
  outline: Point[]
  center: Point
  /** The four sides: the ragged line, and the piece on its other side if there is one. */
  sides: { line: Point[]; other: number | null }[]
}

/** Cuts a w by h sheet into an uneven net of pieces. Neighbours share the same ragged line. */
export function cutPieces(w: number, h: number, cols: number, rows: number, seed: number): Piece[] {
  const random = randomFrom(seed)
  const cw = w / cols
  const ch = h / rows
  const corner = (c: number, r: number): Point => [
    c === 0 ? 0 : c === cols ? w : (c + (random() - 0.5) * 0.62) * cw,
    r === 0 ? 0 : r === rows ? h : (r + (random() - 0.5) * 0.62) * ch,
  ]
  const corners = Array.from({ length: rows + 1 }, (_, r) => Array.from({ length: cols + 1 }, (_, c) => corner(c, r)))

  const ragged = (a: Point, b: Point, straight: boolean): Point[] => {
    if (straight) return [a, b]
    const steps = 11
    const bow = (random() - 0.5) * 15
    const length = Math.hypot(b[0] - a[0], b[1] - a[1])
    const nx = -(b[1] - a[1]) / length
    const ny = (b[0] - a[0]) / length
    return Array.from({ length: steps + 1 }, (_, i): Point => {
      if (i === 0) return a
      if (i === steps) return b
      const t = i / steps
      const off = Math.sin(t * Math.PI) * bow + (random() - 0.5) * 6.5
      return [a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off]
    })
  }
  const across = corners.map((row, r) =>
    row.slice(1).map((end, c) => ragged(row[c]!, end, r === 0 || r === rows)),
  )
  const down = corners.slice(1).map((row, r) =>
    row.map((end, c) => ragged(corners[r]![c]!, end, c === 0 || c === cols)),
  )

  const pieces: Piece[] = []
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const top = across[r]![c]!
      const bottom = across[r + 1]![c]!
      const left = down[r]![c]!
      const right = down[r]![c + 1]!
      const outline = [
        ...top.slice(0, -1),
        ...right.slice(0, -1),
        ...bottom.toReversed().slice(0, -1),
        ...left.toReversed().slice(0, -1),
      ]
      const at = r * cols + c
      pieces.push({
        outline,
        center: [
          outline.reduce((sum, p) => sum + p[0], 0) / outline.length,
          outline.reduce((sum, p) => sum + p[1], 0) / outline.length,
        ],
        sides: [
          { line: top, other: r > 0 ? at - cols : null },
          { line: right, other: c < cols - 1 ? at + 1 : null },
          { line: bottom, other: r < rows - 1 ? at + cols : null },
          { line: left, other: c > 0 ? at - 1 : null },
        ],
      })
    }
  }
  return pieces
}

export function contains(outline: Point[], x: number, y: number): boolean {
  let inside = false
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [xi, yi] = outline[i]!
    const [xj, yj] = outline[j]!
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
