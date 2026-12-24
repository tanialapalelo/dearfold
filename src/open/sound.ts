/** Quiet sounds made in the browser, so there are no audio files. */
const KEY = 'dearfold.mute'
let audio: AudioContext | undefined

export function isMuted(): boolean {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(KEY, muted ? '1' : '0')
  } catch {
    // The choice then lasts until the page is closed.
  }
}

/** Call from a touch or click: browsers allow no sound before that. */
export function wakeSound(): void {
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') void audio.resume().catch(() => undefined)
  } catch {
    audio = undefined
  }
}

function hiss(seconds: number, shape: (t: number) => number): AudioBufferSourceNode {
  const buffer = audio!.createBuffer(1, Math.ceil(seconds * audio!.sampleRate), audio!.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * shape(i / samples.length)
  const source = audio!.createBufferSource()
  source.buffer = buffer
  return source
}

function play(source: AudioScheduledSourceNode, type: BiquadFilterType, from: number, to: number, volume: number, seconds: number) {
  const filter = audio!.createBiquadFilter()
  filter.type = type
  filter.Q.value = 0.8
  filter.frequency.setValueAtTime(from, audio!.currentTime)
  filter.frequency.exponentialRampToValueAtTime(to, audio!.currentTime + seconds)
  const gain = audio!.createGain()
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(audio!.destination)
  source.start()
}

let lastRip = 0

export function rip(): void {
  if (!audio || audio.currentTime - lastRip < 0.07) return
  lastRip = audio.currentTime
  const seconds = 0.2 + Math.random() * 0.16
  // Many small cracks close together sound like fibres giving way.
  let crack = 1
  const source = hiss(seconds, (t) => {
    if (Math.random() < 0.02) crack = 0.25 + Math.random() * 0.75
    return crack * Math.min(1, t * 18) * (1 - t) ** 1.4
  })
  play(source, 'bandpass', 1900 + Math.random() * 900, 3800 + Math.random() * 1400, 0.34, seconds)
}

export function swish(): void {
  if (!audio) return
  play(hiss(1, (t) => Math.sin(t * Math.PI) ** 2 * (0.75 + 0.25 * Math.sin(t * 40))), 'bandpass', 700, 2600, 0.13, 1)
}

export function chime(): void {
  if (!audio) return
  ;[523.25, 659.25, 783.99, 1046.5].forEach((pitch, i) => {
    const at = audio!.currentTime + i * 0.13
    const tone = audio!.createOscillator()
    tone.type = 'sine'
    tone.frequency.value = pitch
    const gain = audio!.createGain()
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(0.055, at + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.7)
    tone.connect(gain).connect(audio!.destination)
    tone.start(at)
    tone.stop(at + 1.8)
  })
}
