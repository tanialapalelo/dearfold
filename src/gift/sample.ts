import type { Gift } from './types'

/** Used by tests and by the preview of steps that are not built yet. */
export const sampleGift: Gift = {
  card: 'pines',
  letter:
    'Dear you,\n\nI kept thinking about the winter we burned the cookies and ate them anyway. I hope this year ends just as warmly.\n\nMerry Christmas,\nme',
  font: 'aurore',
  ink: 'blue',
  stickers: [
    { id: 'cookie', x: 64, y: 408, size: 62, turn: -14 },
    { id: 'tree', x: 288, y: 392, size: 84, turn: 8 },
  ],
  texts: [{ text: 'open slowly', x: 180, y: 440, size: 22, turn: -4 }],
  paper: 'mega',
  ribbon: 'bow',
  ribbonColor: 'berry',
  tape: 'clear',
  inside: 'miss you',
  to: 'you',
  from: 'me',
}
