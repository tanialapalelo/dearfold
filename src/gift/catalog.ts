/**
 * Every choice a gift can hold. Links that were already sent contain these IDs:
 * never rename, reuse or remove one. The first entry of a list is its default.
 */
export interface Choice {
  id: string
  name: string
}

/** What is in season comes first. */
export const CARD_KINDS: Choice[] = [
  { id: 'newyear', name: 'New Year' },
  { id: 'christmas', name: 'Christmas' },
  { id: 'anyday', name: 'Any day' },
]

export const CARDS: (Choice & { kind: string })[] = [
  { id: 'fireworks', name: 'Fireworks', kind: 'newyear' },
  { id: 'y2027', name: '2027', kind: 'newyear' },
  { id: 'midnight', name: 'Midnight', kind: 'newyear' },
  { id: 'sunrise', name: 'Sunrise', kind: 'newyear' },
  { id: 'lanterns', name: 'Lanterns', kind: 'newyear' },
  { id: 'trumpet', name: 'Paper trumpet', kind: 'newyear' },
  { id: 'pines', name: 'Pines', kind: 'christmas' },
  { id: 'wreath', name: 'Wreath', kind: 'christmas' },
  { id: 'candles', name: 'Candles', kind: 'christmas' },
  { id: 'cottage', name: 'Cottage', kind: 'christmas' },
  { id: 'baubles', name: 'Baubles', kind: 'christmas' },
  { id: 'star', name: 'Star', kind: 'christmas' },
  { id: 'birthday', name: 'Birthday', kind: 'anyday' },
  { id: 'love', name: 'Love', kind: 'anyday' },
  { id: 'thanks', name: 'Thank you', kind: 'anyday' },
  { id: 'because', name: 'Just because', kind: 'anyday' },
  { id: 'blank', name: 'Blank', kind: 'anyday' },
]

export const FONT_KINDS: Choice[] = [
  { id: 'hand', name: 'Handwriting' },
  { id: 'fancy', name: 'Fancy' },
  { id: 'print', name: 'Printed' },
]

/** `size` and `line` make the fonts look equally large at the same width. */
export const FONTS: (Choice & { kind: string; family: string; size: number; line: number })[] = [
  { id: 'aurore', name: 'Aurore', kind: 'hand', family: '"La Belle Aurore", cursive', size: 23, line: 1.4 },
  { id: 'pen', name: 'Pen', kind: 'hand', family: '"Nanum Pen Script", cursive', size: 25, line: 1.25 },
  { id: 'beanie', name: 'Beanie', kind: 'hand', family: '"Reenie Beanie", cursive', size: 27, line: 1.15 },
  { id: 'crayon', name: 'Crayon', kind: 'hand', family: 'Gaegu, cursive', size: 21, line: 1.35 },
  { id: 'brush', name: 'Brush', kind: 'hand', family: 'Caveat, cursive', size: 24, line: 1.3 },
  { id: 'neat', name: 'Neat', kind: 'hand', family: '"Patrick Hand", cursive', size: 22, line: 1.35 },
  { id: 'bubbly', name: 'Bubbly', kind: 'hand', family: '"Indie Flower", cursive', size: 20, line: 1.5 },
  { id: 'light', name: 'Light', kind: 'hand', family: '"Shadows Into Light", cursive', size: 21, line: 1.45 },
  { id: 'quick', name: 'Quick', kind: 'hand', family: 'Zeyada, cursive', size: 27, line: 1.2 },
  { id: 'marker', name: 'Marker', kind: 'hand', family: '"Gochi Hand", cursive', size: 21, line: 1.3 },
  { id: 'school', name: 'School', kind: 'hand', family: '"Cedarville Cursive", cursive', size: 20, line: 1.6 },
  { id: 'dancing', name: 'Dancing', kind: 'fancy', family: '"Dancing Script", cursive', size: 24, line: 1.4 },
  { id: 'wedding', name: 'Wedding', kind: 'fancy', family: '"Great Vibes", cursive', size: 28, line: 1.35 },
  { id: 'ribbon', name: 'Ribbon', kind: 'fancy', family: 'Sacramento, cursive', size: 29, line: 1.35 },
  { id: 'paris', name: 'Paris', kind: 'fancy', family: 'Parisienne, cursive', size: 24, line: 1.4 },
  { id: 'postcard', name: 'Postcard', kind: 'fancy', family: 'Pacifico, cursive', size: 18, line: 1.7 },
  { id: 'book', name: 'Book', kind: 'print', family: 'Lora, serif', size: 17, line: 1.65 },
  { id: 'typewriter', name: 'Typewriter', kind: 'print', family: '"Cutive Mono", monospace', size: 17, line: 1.6 },
  { id: 'italic', name: 'Italic', kind: 'print', family: '"Cormorant Garamond", serif', size: 21, line: 1.4 },
  { id: 'classic', name: 'Classic', kind: 'print', family: '"Playfair Display", serif', size: 18, line: 1.6 },
  { id: 'round', name: 'Round', kind: 'print', family: 'Fredoka, sans-serif', size: 18, line: 1.5 },
  { id: 'modern', name: 'Modern', kind: 'print', family: '"Josefin Sans", sans-serif', size: 19, line: 1.5 },
  { id: 'poster', name: 'Poster', kind: 'print', family: '"Amatic SC", cursive', size: 28, line: 1.2 },
  { id: 'pixel', name: 'Pixel', kind: 'print', family: 'VT323, monospace', size: 22, line: 1.25 },
]

/** Every colour is dark enough to read as small text on the card. */
export const INKS: (Choice & { hex: string })[] = [
  { id: 'blue', name: 'Blue', hex: '#23395b' },
  { id: 'royal', name: 'Royal blue', hex: '#2447b8' },
  { id: 'sky', name: 'Sky', hex: '#1f6fb2' },
  { id: 'teal', name: 'Teal', hex: '#0f6e73' },
  { id: 'emerald', name: 'Emerald', hex: '#147a4b' },
  { id: 'green', name: 'Green', hex: '#2e4b3e' },
  { id: 'olive', name: 'Olive', hex: '#5f6420' },
  { id: 'gold', name: 'Gold', hex: '#8a6410' },
  { id: 'orange', name: 'Orange', hex: '#b5530f' },
  { id: 'coral', name: 'Coral', hex: '#c4452f' },
  { id: 'red', name: 'Red', hex: '#b2202e' },
  { id: 'wine', name: 'Wine', hex: '#6b1a2b' },
  { id: 'rose', name: 'Rose', hex: '#b04a62' },
  { id: 'pink', name: 'Pink', hex: '#c2377a' },
  { id: 'plum', name: 'Plum', hex: '#6a3d5b' },
  { id: 'lilac', name: 'Lilac', hex: '#8a5aa8' },
  { id: 'purple', name: 'Purple', hex: '#5b2f91' },
  { id: 'brown', name: 'Brown', hex: '#6b4226' },
  { id: 'grey', name: 'Grey', hex: '#5f6368' },
  { id: 'black', name: 'Black', hex: '#2b2422' },
]

/** What is in season comes first. */
export const STICKER_GROUPS: (Choice & { stickers: Choice[] })[] = [
  {
    id: 'newyear',
    name: 'New Year',
    stickers: [
      { id: 'sparkles', name: 'Sparkles' },
      { id: 'popper', name: 'Party popper' },
      { id: 'balloon', name: 'Balloon' },
      { id: 'confetti', name: 'Confetti ball' },
      { id: 'party', name: 'Party face' },
      { id: 'glow', name: 'Glowing star' },
      { id: 'clock', name: 'Clock' },
      { id: 'alarmclock', name: 'Alarm clock' },
      { id: 'hourglass', name: 'Hourglass' },
      { id: 'calendar', name: 'Calendar' },
      { id: 'trumpet', name: 'Trumpet' },
      { id: 'drum', name: 'Drum' },
      { id: 'firecracker', name: 'Firecracker' },
      { id: 'mirrorball', name: 'Mirror ball' },
      { id: 'topper', name: 'Top hat' },
      { id: 'starstruck', name: 'Star eyes' },
      { id: 'dizzy', name: 'Shooting star' },
      { id: 'rocket', name: 'Rocket' },
      { id: 'target', name: 'Target' },
      { id: 'trophy', name: 'Trophy' },
      { id: 'memo', name: 'Resolutions' },
      { id: 'sun', name: 'Sunshine' },
      { id: 'world', name: 'World' },
      { id: 'pinata', name: 'Piñata' },
    ],
  },
  {
    id: 'christmas',
    name: 'Christmas',
    stickers: [
      { id: 'santa', name: 'Santa' },
      { id: 'deer', name: 'Reindeer' },
      { id: 'snowflake', name: 'Snowflake' },
      { id: 'candle', name: 'Candle' },
      { id: 'gloves', name: 'Gloves' },
      { id: 'sled', name: 'Sled' },
      { id: 'tree', name: 'Christmas tree' },
      { id: 'snowman', name: 'Snowman' },
      { id: 'star', name: 'Star' },
      { id: 'present', name: 'Present' },
      { id: 'bell', name: 'Bell' },
      { id: 'scarf', name: 'Scarf' },
    ],
  },
  {
    id: 'animals',
    name: 'Animals',
    stickers: [
      { id: 'bear', name: 'Bear' },
      { id: 'penguin', name: 'Penguin' },
      { id: 'fox', name: 'Fox' },
      { id: 'cat', name: 'Cat' },
      { id: 'rabbit', name: 'Rabbit' },
      { id: 'teddy', name: 'Teddy bear' },
      { id: 'panda', name: 'Panda' },
      { id: 'polarbear', name: 'Polar bear' },
      { id: 'koala', name: 'Koala' },
      { id: 'hamster', name: 'Hamster' },
      { id: 'dog', name: 'Dog' },
      { id: 'chick', name: 'Chick' },
      { id: 'duck', name: 'Duck' },
      { id: 'frog', name: 'Frog' },
      { id: 'otter', name: 'Otter' },
      { id: 'seal', name: 'Seal' },
      { id: 'hedgehog', name: 'Hedgehog' },
      { id: 'owl', name: 'Owl' },
      { id: 'sloth', name: 'Sloth' },
      { id: 'llama', name: 'Llama' },
      { id: 'swan', name: 'Swan' },
      { id: 'flamingo', name: 'Flamingo' },
      { id: 'whale', name: 'Whale' },
      { id: 'unicorn', name: 'Unicorn' },
    ],
  },
  {
    id: 'love',
    name: 'Love',
    stickers: [
      { id: 'redheart', name: 'Red heart' },
      { id: 'pinkheart', name: 'Pink heart' },
      { id: 'blueheart', name: 'Blue heart' },
      { id: 'purpleheart', name: 'Purple heart' },
      { id: 'sparkheart', name: 'Sparkling heart' },
      { id: 'twohearts', name: 'Two hearts' },
      { id: 'heartarrow', name: 'Heart with arrow' },
      { id: 'giftheart', name: 'Heart with ribbon' },
      { id: 'loveletter', name: 'Love letter' },
      { id: 'kiss', name: 'Kiss' },
      { id: 'ring', name: 'Ring' },
      { id: 'gem', name: 'Gem' },
    ],
  },
  {
    id: 'dreamy',
    name: 'Dreamy',
    stickers: [
      { id: 'ribbon', name: 'Ribbon' },
      { id: 'moon', name: 'Moon' },
      { id: 'planet', name: 'Planet' },
      { id: 'umbrella', name: 'Umbrella' },
      { id: 'cloud', name: 'Cloud' },
      { id: 'rainbow', name: 'Rainbow' },
      { id: 'crown', name: 'Crown' },
      { id: 'crystalball', name: 'Crystal ball' },
      { id: 'wand', name: 'Magic wand' },
      { id: 'bubbles', name: 'Bubbles' },
      { id: 'feather', name: 'Feather' },
      { id: 'ballet', name: 'Ballet shoes' },
      { id: 'music', name: 'Music notes' },
      { id: 'headphones', name: 'Headphones' },
      { id: 'camera', name: 'Camera' },
      { id: 'shell', name: 'Shell' },
      { id: 'carousel', name: 'Carousel horse' },
      { id: 'oldkey', name: 'Old key' },
    ],
  },
  {
    id: 'garden',
    name: 'Garden',
    stickers: [
      { id: 'tulip', name: 'Tulip' },
      { id: 'sunflower', name: 'Sunflower' },
      { id: 'rose', name: 'Rose' },
      { id: 'blossom', name: 'Blossom' },
      { id: 'herb', name: 'Leaves' },
      { id: 'bouquet', name: 'Bouquet' },
      { id: 'sakura', name: 'Cherry blossom' },
      { id: 'hibiscus', name: 'Hibiscus' },
      { id: 'hyacinth', name: 'Hyacinth' },
      { id: 'lotus', name: 'Lotus' },
      { id: 'clover', name: 'Lucky clover' },
      { id: 'mushroom', name: 'Mushroom' },
      { id: 'butterfly', name: 'Butterfly' },
      { id: 'bee', name: 'Bee' },
      { id: 'ladybug', name: 'Ladybug' },
      { id: 'cactus', name: 'Cactus' },
      { id: 'seedling', name: 'Seedling' },
      { id: 'plant', name: 'Potted plant' },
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
      { id: 'cupcake', name: 'Cupcake' },
      { id: 'shortcake', name: 'Shortcake' },
      { id: 'icecream', name: 'Ice cream' },
      { id: 'bubbletea', name: 'Bubble tea' },
      { id: 'croissant', name: 'Croissant' },
      { id: 'pancakes', name: 'Pancakes' },
      { id: 'peach', name: 'Peach' },
      { id: 'cherries', name: 'Cherries' },
      { id: 'lemon', name: 'Lemon' },
      { id: 'avocado', name: 'Avocado' },
      { id: 'lollipop', name: 'Lollipop' },
      { id: 'tea', name: 'Cup of tea' },
    ],
  },
  {
    id: 'moods',
    name: 'Moods',
    stickers: [
      { id: 'lovely', name: 'In love' },
      { id: 'hug', name: 'Hug' },
      { id: 'please', name: 'Please' },
      { id: 'angel', name: 'Angel' },
      { id: 'happytears', name: 'Happy tears' },
      { id: 'blowkiss', name: 'Blow a kiss' },
    ],
  },
]

export const STICKERS: Choice[] = STICKER_GROUPS.flatMap((group) => group.stickers)

/** `sky` is the color of the whole page around a gift in this paper. */
export const PAPERS: (Choice & { sky: string })[] = [
  { id: 'mega', name: 'Mega mendung', sky: '#fbeab4' },
  { id: 'fireworks', name: 'Fireworks', sky: '#fbe9c6' },
  { id: 'goldstars', name: 'Gold stars', sky: '#e6e1f7' },
  { id: 'streamers', name: 'Streamers', sky: '#dcebf7' },
  { id: 'balloons', name: 'Balloons', sky: '#fbe3e6' },
  { id: 'confetti', name: 'Confetti', sky: '#e9e2f8' },
  { id: 'starlight', name: 'Starlight', sky: '#fbeecb' },
  { id: 'tartan', name: 'Tartan', sky: '#e2efdf' },
  { id: 'holly', name: 'Holly', sky: '#fbe4e1' },
  { id: 'gingerbread', name: 'Gingerbread', sky: '#dfeaf5' },
  { id: 'silk', name: 'Checked silk', sky: '#e7dff7' },
  { id: 'pine', name: 'Pine', sky: '#fbe0e2' },
  { id: 'candy', name: 'Candy stripe', sky: '#d8eee0' },
  { id: 'kraft', name: 'Kraft', sky: '#dfe9cd' },
  { id: 'snow', name: 'Snow', sky: '#fde4cf' },
  { id: 'hearts', name: 'Hearts', sky: '#fbe3e6' },
  { id: 'gingham', name: 'Gingham', sky: '#e3efd8' },
  { id: 'daisies', name: 'Daisies', sky: '#dcebf7' },
  { id: 'bows', name: 'Little bows', sky: '#fbe6d8' },
]

export const RIBBONS: Choice[] = [
  { id: 'bow', name: 'Bow' },
  { id: 'band', name: 'Flat band' },
  { id: 'twine', name: 'Twine' },
  { id: 'none', name: 'None' },
]

/** The shadow in a fold, the ribbon itself, its stitches, and stripes across it if it has them. */
export const RIBBON_COLORS: (Choice & { dark: string; base: string; light: string; stripe?: string })[] = [
  { id: 'berry', name: 'Berry', dark: '#9c3558', base: '#dd7693', light: '#ffd9e2' },
  { id: 'gold', name: 'Gold', dark: '#a77b35', base: '#e6bf74', light: '#fff0cd' },
  { id: 'goldstripe', name: 'Gold stripe', dark: '#b89a6a', base: '#fffaf0', light: '#fffaf0', stripe: '#e6bf74' },
  { id: 'silver', name: 'Silver', dark: '#7d8598', base: '#cdd3df', light: '#fbfcff' },
  { id: 'midnight', name: 'Midnight', dark: '#333f73', base: '#6272b0', light: '#d8def6' },
  { id: 'candycane', name: 'Candy cane', dark: '#c98a90', base: '#fffaf0', light: '#fffaf0', stripe: '#d4475c' },
  { id: 'forest', name: 'Forest', dark: '#24523f', base: '#4a8a6d', light: '#d3ebde' },
  { id: 'cream', name: 'Cream', dark: '#b89f86', base: '#f3e6d3', light: '#fffdf8' },
  { id: 'red', name: 'Red', dark: '#8a1d36', base: '#cc4359', light: '#f7a9b0' },
  { id: 'green', name: 'Green', dark: '#4b7d68', base: '#8dbba5', light: '#daf0e4' },
  { id: 'blue', name: 'Blue', dark: '#4f6fa8', base: '#8fb0df', light: '#dfecfb' },
  { id: 'lilac', name: 'Lilac', dark: '#7a5f9e', base: '#b9a2d8', light: '#eee5fa' },
  { id: 'peach', name: 'Peach', dark: '#b0623f', base: '#efa884', light: '#ffe5d6' },
]

export const TAPES: Choice[] = [
  { id: 'clear', name: 'Clear' },
  { id: 'stars', name: 'Gold stars' },
  { id: 'red', name: 'Red' },
  { id: 'washi', name: 'Washi' },
  { id: 'holly', name: 'Holly berries' },
]

/** The choice with this ID, or the default when this version does not know it. */
export function pick<T extends Choice>(list: readonly T[], id: string): T {
  return list.find((item) => item.id === id) ?? list[0]!
}
