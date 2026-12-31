export const cut = 'url(#cut)'
export const turns = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n)

/** A greeting on the front of a card: the same letters twice, as if cut from two sheets. */
export function Words({ x, y, size, color, under, children }: { x: number; y: number; size: number; color: string; under: string; children: string }) {
  const letters = { x, textAnchor: 'middle', fontFamily: 'Borel, cursive', fontSize: size, strokeLinejoin: 'round' } as const
  return (
    <g transform={`rotate(-4 ${x} ${y})`}>
      <text {...letters} y={y + 1.6} fill={under} stroke={under} strokeWidth={size / 7}>{children}</text>
      <text {...letters} y={y} fill={color} stroke={color} strokeWidth={size / 26}>{children}</text>
    </g>
  )
}

/** Each flake has its own size, place, speed and drift. */
export function Snow({ count }: { count: number }) {
  return (
    <g fill="#fff">
      {Array.from({ length: count }, (_, i) => {
        const size = 0.9 + ((i * 7) % 10) / 5
        const seconds = 15 - size * 2.6
        return (
          <circle key={i} className={i % 2 ? 'life-snow' : 'life-snow other'} cx={(i * 67) % 240} cy="-8" r={size}
            opacity={0.55 + size / 7} style={{ animationDuration: `${seconds}s`, animationDelay: `${-((i * 2.7) % seconds)}s` }} />
        )
      })}
    </g>
  )
}

/** Falls like snow, but turns over on the way. */
export function Confetti({ count }: { count: number }) {
  const colors = ['#e58aa0', '#f6c55f', '#a3c9b0', '#8fb0df', '#b9a2d8']
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const seconds = 7 + ((i * 5) % 7) * 0.7
        const time = { animationDuration: `${seconds}s`, animationDelay: `${-((i * 2.3) % seconds)}s` }
        return (
          <g key={i} className={i % 2 ? 'life-snow' : 'life-snow other'} style={time}>
            <rect className="life-turn" x={(i * 67) % 236} y="-12" width="7" height="4" rx="1" fill={colors[i % colors.length]} style={{ animationDelay: `${i * -0.4}s` }} />
          </g>
        )
      })}
    </g>
  )
}

export function Petals({ count }: { count: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const seconds = 10 + ((i * 3) % 5)
        return (
          <g key={i} className={i % 2 ? 'life-snow' : 'life-snow other'} style={{ animationDuration: `${seconds}s`, animationDelay: `${-((i * 3.1) % seconds)}s` }}>
            <path className="life-turn slow" d={`M${(i * 83) % 232} -14q7-5 11 1-3 6-11-1z`} fill={i % 3 ? '#fbd273' : '#f5b957'} style={{ animationDelay: `${i * -0.7}s` }} />
          </g>
        )
      })}
    </g>
  )
}

export function Butterfly({ x, y, size, color, light, wait }: { x: number; y: number; size: number; color: string; light: string; wait: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <g className="life-flutter" style={{ animationDelay: `${wait}s` }}>
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g className="life-wing">
              <path d="M1 0C4-17 23-21 22-7 21 2 10 4 1 1zM1 1c9 0 16 4 13 11C10 19 2 12 1 1z" fill={color} />
              <path d="M5-3c2-8 12-10 12-3 0 4-6 5-12 3z" fill={light} />
            </g>
          </g>
        ))}
        <path d="M0-7V9M0-7q-2-5-5-6M0-7q2-5 5-6" stroke="#7a4a5a" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      </g>
    </g>
  )
}

export function Spark({ x, y, wait }: { x: number; y: number; wait: number }) {
  return <path className="life-spark" d={`M${x} ${y - 9}q1.4 7.6 9 9-7.6 1.4-9 9-1.4-7.6-9-9 7.6-1.4 9-9z`} style={{ animationDelay: `${wait}s` }} />
}
