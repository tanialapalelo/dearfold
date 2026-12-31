/** Everything in one gift. The editor changes it, the link carries it, the receiver page draws it. */
export interface Gift {
  card: string
  letter: string
  font: string
  ink: string
  stickers: Placed[]
  texts: PlacedText[]
  paper: string
  ribbon: string
  ribbonColor: string
  tape: string
  /** Printed over and over on the inside of the wrapping paper. */
  inside: string
  to: string
  from: string
}

/** Position of the middle, in units of the sheet, which is always SHEET.width wide. */
export interface Spot {
  x: number
  y: number
  /** Width in sheet units for a sticker, font size for text. */
  size: number
  /** Degrees, -180 to 180. */
  turn: number
}

export interface Placed extends Spot {
  id: string
}

export interface PlacedText extends Spot {
  text: string
}

/** The inside of the card. It is laid out at this width and scaled as a whole. */
export const SHEET = { width: 360, height: 480, maxHeight: 1440 } as const

/** Text lengths are in UTF-16 units, like `maxlength` in browsers. */
export const LIMITS = {
  letter: 1000,
  inside: 24,
  name: 30,
  text: 60,
  stickers: 20,
  texts: 5,
  stickerSize: { min: 24, max: 160 },
  textSize: { min: 12, max: 64 },
} as const

export const emptyGift = (): Gift => ({
  card: 'fireworks',
  letter: '',
  font: 'aurore',
  ink: 'blue',
  stickers: [],
  texts: [],
  paper: 'mega',
  ribbon: 'bow',
  ribbonColor: 'berry',
  tape: 'clear',
  inside: '',
  to: '',
  from: '',
})
