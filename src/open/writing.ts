/**
 * When each letter appears, in milliseconds. A hand is not a machine: it slows
 * down for capitals and rests after a comma, a sentence and a line.
 */
export function writingTimes(text: string, longest = 9000): number[] {
  let at = 0
  const times = [...text].flatMap((letter, i) => {
    const slower = /\p{Lu}/u.test(letter) ? 1.7 : letter === ' ' ? 1.3 : 1
    at += 26 * slower * (0.7 + 0.6 * Math.abs(Math.sin(i * 12.9898)))
    const now = at
    if (/[.!?]/.test(letter)) at += 240
    else if (/[,;:]/.test(letter)) at += 130
    else if (letter === '\n') at += 170
    return Array.from({ length: letter.length }, () => now)
  })
  const squeeze = Math.min(1, longest / (at || 1))
  return times.map((time) => time * squeeze)
}
