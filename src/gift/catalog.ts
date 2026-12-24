/**
 * Every choice a gift can hold. Links that were already sent contain these IDs:
 * never rename, reuse or remove one. The first entry of a list is its default.
 */
export interface Choice {
  id: string
  name: string
}

export const CARDS: (Choice & { occasion: string })[] = [
  { id: 'pines', name: 'Pines', occasion: 'christmas' },
  { id: 'wreath', name: 'Wreath', occasion: 'christmas' },
  { id: 'candles', name: 'Candles', occasion: 'christmas' },
  { id: 'cottage', name: 'Cottage', occasion: 'christmas' },
  { id: 'baubles', name: 'Baubles', occasion: 'christmas' },
  { id: 'star', name: 'Star', occasion: 'christmas' },
  { id: 'birthday', name: 'Birthday', occasion: 'birthday' },
  { id: 'love', name: 'Love', occasion: 'love' },
  { id: 'thanks', name: 'Thank you', occasion: 'thanks' },
  { id: 'because', name: 'Just because', occasion: 'because' },
  { id: 'blank', name: 'Blank', occasion: 'blank' },
]

/** `size` and `line` make the fonts look equally large at the same width. */
export const FONTS: (Choice & { family: string; size: number; line: number })[] = [
  { id: 'aurore', name: 'Aurore', family: '"La Belle Aurore", cursive', size: 23, line: 1.4 },
  { id: 'pen', name: 'Pen', family: '"Nanum Pen Script", cursive', size: 25, line: 1.25 },
  { id: 'beanie', name: 'Beanie', family: '"Reenie Beanie", cursive', size: 27, line: 1.15 },
  { id: 'crayon', name: 'Crayon', family: 'Gaegu, cursive', size: 21, line: 1.35 },
  { id: 'brush', name: 'Brush', family: 'Caveat, cursive', size: 24, line: 1.3 },
  { id: 'book', name: 'Book', family: 'Lora, serif', size: 17, line: 1.65 },
  { id: 'typewriter', name: 'Typewriter', family: '"Cutive Mono", monospace', size: 17, line: 1.6 },
  { id: 'italic', name: 'Italic', family: '"Cormorant Garamond", serif', size: 21, line: 1.4 },
]

export const INKS: (Choice & { hex: string })[] = [
  { id: 'blue', name: 'Blue', hex: '#23395b' },
  { id: 'black', name: 'Black', hex: '#2b2422' },
  { id: 'red', name: 'Red', hex: '#b2202e' },
  { id: 'green', name: 'Green', hex: '#2e4b3e' },
  { id: 'plum', name: 'Plum', hex: '#6a3d5b' },
]

export const STICKER_GROUPS: (Choice & { stickers: Choice[] })[] = [
  {
    id: 'cute',
    name: 'Cute',
    stickers: [
      { id: 'bear', name: 'Bear' },
      { id: 'penguin', name: 'Penguin' },
      { id: 'fox', name: 'Fox' },
      { id: 'cat', name: 'Cat' },
      { id: 'rabbit', name: 'Rabbit' },
      { id: 'teddy', name: 'Teddy bear' },
    ],
  },
  {
    id: 'food',
    name: 'Food',
    stickers: [
      { id: 'cookie', name: 'Cookie' },
      { id: 'cake', name: 'Cake' },
      { id: 'cocoa', name: 'Hot drink' },
      { id: 'strawberry', name: 'Strawberry' },
      { id: 'doughnut', name: 'Doughnut' },
      { id: 'candy', name: 'Candy' },
    ],
  },
  {
    id: 'flowers',
    name: 'Flowers',
    stickers: [
      { id: 'tulip', name: 'Tulip' },
      { id: 'sunflower', name: 'Sunflower' },
      { id: 'rose', name: 'Rose' },
      { id: 'blossom', name: 'Blossom' },
      { id: 'herb', name: 'Leaves' },
      { id: 'bouquet', name: 'Bouquet' },
    ],
  },
  {
    id: 'holiday',
    name: 'Holiday',
    stickers: [
      { id: 'tree', name: 'Christmas tree' },
      { id: 'snowman', name: 'Snowman' },
      { id: 'star', name: 'Star' },
      { id: 'present', name: 'Present' },
      { id: 'bell', name: 'Bell' },
      { id: 'scarf', name: 'Scarf' },
    ],
  },
]

export const STICKERS: Choice[] = STICKER_GROUPS.flatMap((group) => group.stickers)

export const PAPERS: Choice[] = [
  { id: 'mega', name: 'Mega mendung' },
  { id: 'silk', name: 'Checked silk' },
  { id: 'pine', name: 'Pine' },
  { id: 'candy', name: 'Candy stripe' },
  { id: 'kraft', name: 'Kraft' },
  { id: 'snow', name: 'Snow' },
]

export const RIBBONS: Choice[] = [
  { id: 'bow', name: 'Bow' },
  { id: 'band', name: 'Flat band' },
  { id: 'twine', name: 'Twine' },
  { id: 'none', name: 'None' },
]

/** From the shadow in a fold to the brightest sheen. */
export const RIBBON_COLORS: (Choice & { dark: string; base: string; light: string })[] = [
  { id: 'gold', name: 'Gold', dark: '#87560f', base: '#d79a2f', light: '#fbe0a0' },
  { id: 'red', name: 'Red', dark: '#7d0f1b', base: '#c22c3b', light: '#f08a8e' },
  { id: 'green', name: 'Green', dark: '#143026', base: '#2f6650', light: '#8dbba4' },
  { id: 'cream', name: 'Cream', dark: '#b3a283', base: '#eee2c8', light: '#ffffff' },
  { id: 'blue', name: 'Blue', dark: '#22305f', base: '#4a62ab', light: '#aebde8' },
]

export const TAPES: Choice[] = [
  { id: 'clear', name: 'Clear' },
  { id: 'red', name: 'Red' },
  { id: 'washi', name: 'Washi' },
]

/** The choice with this ID, or the default when this version does not know it. */
export function pick<T extends Choice>(list: readonly T[], id: string): T {
  return list.find((item) => item.id === id) ?? list[0]!
}
