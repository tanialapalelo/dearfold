import type { ReactNode } from 'react'
import { Confetti, cut, Spark, turns, Words } from './cardParts'

/** The numbers of the year as one thick line each, around their own middle. */
const TWO = 'M-21-22q1-23 22-23 21 0 21 21 0 17-43 57h46'
const ZERO = 'M0-45c30 0 30 78 0 78s-30-78 0-78z'
const SEVEN = 'M-22-44h45q-25 36-28 78'
const YEAR = [[TWO, 78, 146, '#d9607f'], [ZERO, 160, 142, '#f3bf5c'], [TWO, 80, 246, '#8fb0df'], [SEVEN, 162, 246, '#6fa08a']] as const

const BURSTS = [[120, 142, 54, '#d9607f', '#ffe3a0'], [50, 116, 32, '#f6c55f', '#fff6d8'], [194, 108, 34, '#8fb0df', '#fffaf0'], [62, 196, 25, '#ee92a8', '#ffe9ee'], [184, 188, 28, '#fffaf0', '#f6c55f']] as const
const LANTERNS = [[120, 150, 1.25], [54, 122, 0.8], [190, 112, 0.86], [62, 206, 0.6], [186, 196, 0.68]] as const
const FIRST_LIGHT = [[120, 218, 34], [104, 232, 26], [84, 246, 38], [112, 258, 22]] as const

/** New Year scenes, 240 by 320, in the same cut paper as the others. */
export const NEW_YEAR_ART: Record<string, ReactNode> = {
  fireworks: (
    <>
      <rect width="240" height="320" fill="#c6c3ee" />
      <circle cx="120" cy="142" r="96" fill="#d3d0f4" /><circle cx="120" cy="142" r="66" fill="#dfdbf8" />
      {BURSTS.map(([x, y, r, color, tips]) => <Burst key={x} x={x} y={y} r={r} color={color} tips={tips} />)}
      <path d="M0 238q60-34 126-10t114-12v104H0z" fill="#a9a5e0" filter={cut} />
      <g filter={cut} fill="#8a85cb"><path d="M14 290v-42l17-16 17 16v42zM58 290v-60h28v60zM150 290v-52l14-20 14 20v52zM190 290v-38l18-15 18 15v38z" /></g>
      <g filter={cut} fill="#6f9f97"><path d="M118 212l22 34h-44zM118 232l28 40H90zM118 254l33 40H85z" /></g>
      <g fill="#ffe3a0">{([[24, 254], [35, 254], [64, 238], [74, 238], [64, 254], [160, 244], [160, 260], [201, 258], [212, 258]] as const).map(([x, y]) => <rect key={`${x} ${y}`} x={x} y={y} width="6" height="8" rx="1" />)}</g>
      <path d="M118 198l4 9 10 1-8 7 3 10-9-5-9 5 3-10-8-7 10-1z" fill="#f9cb6a" filter={cut} />
      <path d="M0 282q70-24 130-8t110-6v52H0z" fill="#fffdf8" filter={cut} />
      <Words x={120} y={50} size={24} color="#6a4fa0" under="#fff">Happy New Year</Words>
    </>
  ),
  y2027: (
    <>
      <rect width="240" height="320" fill="#fbd5c6" />
      <circle cx="120" cy="186" r="112" fill="#fde3d8" />
      <path d="M0 74q120 34 240 0" stroke="#c99a72" strokeWidth="1.6" fill="none" />
      <g filter={cut}>{(['#d9607f', '#f3bf5c', '#6fa08a', '#8fb0df', '#ee92a8', '#f3bf5c', '#6fa08a', '#d9607f'] as const).map((color, i) => {
        const x = 9 + i * 31
        const y = 74 + 17 * (1 - ((x + 8 - 120) / 120) ** 2)
        return <path key={i} d={`M${x} ${y - 1}h18l-9 20z`} fill={color} />
      })}</g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <g stroke="#fffdf8" strokeWidth="28" filter={cut}>{YEAR.map(([d, x, y]) => <path key={x} d={d} transform={`translate(${x} ${y})`} />)}</g>
        {YEAR.map(([d, x, y, color]) => <path key={x} d={d} transform={`translate(${x} ${y})`} stroke={color} strokeWidth="17" filter={cut} />)}
      </g>
      <Words x={120} y={50} size={28} color="#b8436a" under="#fff">Hello</Words>
    </>
  ),
  midnight: (
    <>
      <rect width="240" height="320" fill="#cde8dc" />
      <circle cx="120" cy="186" r="104" fill="#dcf0e6" />
      <path d="M0 286q120-18 240 0v34H0z" fill="#a3c9b0" filter={cut} />
      <g filter={cut} stroke="#c99a72" strokeWidth="11" strokeLinecap="round"><path d="M78 238l-16 40M162 238l16 40" /></g>
      <g filter={cut} fill="#e58aa0"><path d="M56 138q-14-38 20-46 26-4 30 18zM184 138q14-38-20-46-26-4-30 18z" /></g>
      <g filter={cut} fill="#e6bf74"><path d="M114 92h12v22h-12z" /><rect x="102" y="82" width="36" height="13" rx="6" /></g>
      <circle cx="120" cy="186" r="76" fill="#d9607f" filter={cut} /><circle cx="120" cy="186" r="61" fill="#fffaf0" filter={cut} />
      <g fill="#b98aa0">{turns(12).map((a) => <rect key={a} x="118" y={a % 90 ? 134 : 131} width="4" height={a % 90 ? 7 : 13} rx="2" transform={`rotate(${a} 120 186)`} />)}</g>
      <g filter={cut} strokeLinecap="round"><path d="M120 186L117 156" stroke="#7a5f9e" strokeWidth="7" /><path d="M120 186L100 146" stroke="#7a5f9e" strokeWidth="5" /></g>
      <circle cx="120" cy="186" r="6" fill="#f3bf5c" filter={cut} />
      <Words x={120} y={52} size={30} color="#4f8570" under="#fff">Here we go</Words>
    </>
  ),
  sunrise: (
    <>
      <rect width="240" height="320" fill="#fbd3d3" />
      <path d="M0 118q70-22 130-6t110-10v110H0z" fill="#fddccb" filter={cut} /><path d="M0 158q60-18 120-6t120-8v70H0z" fill="#fee9c9" filter={cut} />
      <g fill="#fbd98f" filter={cut}>{turns(20).filter((a) => a < 90 || a > 270).map((a) => <path key={a} d="M113 138l7-26 7 26z" transform={`rotate(${a} 120 204)`} />)}</g>
      <circle cx="120" cy="204" r="56" fill="#f9b45f" filter={cut} /><circle cx="120" cy="204" r="41" fill="#fbcb7a" filter={cut} />
      <path d="M0 204q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v116H0z" fill="#a9c8ec" filter={cut} />
      <g fill="#fff1c4">{FIRST_LIGHT.map(([x, y, w]) => <rect key={y} x={x - w / 2} y={y} width={w} height="4" rx="2" />)}</g>
      <path d="M0 238q15 9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v82H0z" fill="#8fb4e2" filter={cut} opacity=".85" />
      <g filter={cut}><path d="M176 196v42" stroke="#b07a5a" strokeWidth="3" /><path d="M172 192v38h-28q22-12 28-38z" fill="#fffdf8" /><path d="M180 200v30h18q-14-10-18-30z" fill="#ee92a8" /><path d="M142 236h64q-6 18-20 18h-26q-14 0-18-18z" fill="#c9705f" /></g>
      <path d="M0 266q15-9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v54H0z" fill="#b9b3e6" filter={cut} /><path d="M0 294q15 9 30 0t30 0 30 0 30 0 30 0 30 0 30 0 30 0v26H0z" fill="#d3cff2" filter={cut} />
      <Words x={120} y={56} size={28} color="#b8436a" under="#fff">A fresh start</Words>
    </>
  ),
  lanterns: (
    <>
      <rect width="240" height="320" fill="#d9c9ee" />
      <path d="M0 176q60-34 120-12t120-22v178H0z" fill="#e8d3ee" filter={cut} />
      <path d="M0 232q40-46 86-20 44-40 86-6 34-20 68 8v106H0z" fill="#b5a5dc" filter={cut} />
      <path d="M0 254q70-24 130-6t110-10v82H0z" fill="#9c8fd0" filter={cut} />
      {LANTERNS.map(([x, y, s]) => <Lantern key={y} x={x} y={y} size={s} />)}
      <path d="M0 278q120-12 240 0v42H0z" fill="#c9d6f4" filter={cut} />
      <g fill="#fbcf8c" opacity=".8">{([[120, 288, 30], [58, 294, 18], [188, 292, 20], [122, 298, 18]] as const).map(([x, y, w]) => <rect key={`${x} ${y}`} x={x - w / 2} y={y} width={w} height="3.6" rx="1.8" />)}</g>
      <g fill="#fffaf0"><circle cx="24" cy="84" r="2" /><circle cx="92" cy="96" r="1.6" /><circle cx="218" cy="70" r="2.2" /><circle cx="150" cy="82" r="1.5" /><circle cx="24" cy="164" r="1.6" /><circle cx="222" cy="158" r="1.8" /></g>
      <Words x={120} y={50} size={29} color="#6a4fa0" under="#fff">Make a wish</Words>
    </>
  ),
  trumpet: (
    <>
      <rect width="240" height="320" fill="#fbe6a8" />
      <circle cx="112" cy="196" r="98" fill="#fdefc6" />
      <g fill="none" strokeWidth="6" strokeLinecap="round" filter={cut}>
        <path d="M172 148q8-26 26-24t10 22 20 10" stroke="#8fb0df" /><path d="M156 128q-14-20 0-32t-6-26" stroke="#a3c9b0" /><path d="M180 172q20 0 24 18t24 10" stroke="#ee92a8" />
      </g>
      <g transform="translate(98 212) rotate(-42)">
        <g filter={cut} fill="#f3bf5c">{turns(15).map((a) => <path key={a} d="M0-32q6-9 0-19-6 10 0 19z" transform={`translate(62 0) scale(.42 1) rotate(${a})`} />)}</g>
        <g filter={cut}>
          {(['#fffaf0', '#d9607f', '#fffaf0', '#6fa08a', '#fffaf0', '#d9607f'] as const).map((color, i) => {
            const [a, b] = [-74 + i * 22.7, -74 + (i + 1) * 22.7]
            const [ha, hb] = [6 + (i * 28) / 6, 6 + ((i + 1) * 28) / 6]
            return <path key={i} d={`M${a} ${-ha}L${b} ${-hb}V${hb}L${a} ${ha}z`} fill={color} />
          })}
        </g>
        <rect x="-92" y="-5" width="20" height="10" rx="4" fill="#f3bf5c" filter={cut} />
        <ellipse cx="62" cy="0" rx="13" ry="35" fill="#ee92a8" filter={cut} /><ellipse cx="62" cy="0" rx="8" ry="26" fill="#b8436a" />
      </g>
      <g filter={cut}>{([[34, 118, '#d9607f'], [70, 100, '#8fb0df'], [212, 226, '#6fa08a'], [196, 262, '#d9607f'], [40, 276, '#8fb0df'], [128, 284, '#f3bf5c'], [98, 124, '#f3bf5c'], [26, 200, '#6fa08a']] as const).map(([x, y, color]) => <rect key={x} x={x} y={y} width="10" height="7" fill={color} transform={`rotate(${x} ${x} ${y})`} />)}</g>
      <Words x={120} y={56} size={36} color="#b8436a" under="#fff">Hooray!</Words>
    </>
  ),
}

/** What moves on them. */
export const NEW_YEAR_LIFE: Record<string, ReactNode> = {
  fireworks: (
    <>
      {([[86, 112, 28, '#ffe3a0'], [160, 158, 40, '#fff'], [120, 142, 58, '#ffd0dc'], [206, 146, 30, '#ffe3a0'], [34, 160, 30, '#fff']] as const).map(([x, y, r, color], i) => (
        <g key={x} transform={`translate(${x} ${y})`} fill={color}>
          <g className="life-burst" style={{ animationDelay: `${i * -0.84}s` }}>{turns(14).map((a) => <path key={a} d={`M0 ${-r * 0.42}q2.4 ${-r * 0.3} 0 ${-r * 0.58}-2.4 ${r * 0.28} 0 ${r * 0.58}z`} transform={`rotate(${a})`} />)}</g>
        </g>
      ))}
    </>
  ),
  y2027: <Confetti count={22} />,
  midnight: (
    <>
      <path className="life-tick" d="M120 198V138" stroke="#d9607f" strokeWidth="2.4" strokeLinecap="round" /><circle cx="120" cy="186" r="3.4" fill="#d9607f" />
      <Confetti count={14} />
    </>
  ),
  sunrise: (
    <>
      <circle className="life-sun" cx="120" cy="180" r="15" fill="#fff1c4" />
      <g fill="#fffaf0">{FIRST_LIGHT.map(([x, y, w], i) => <rect key={y} className="life-glow" x={x - w / 2} y={y} width={w} height="4" rx="2" style={{ animationDelay: `${i * -0.9}s` }} />)}</g>
      {([[0, 0, 1], [19, 10, 0.8]] as const).map(([x, y, size], i) => (
        <g key={x} className="life-bird"><g transform={`translate(${x - 26} ${132 + y}) scale(${size})`}>
          <path className="life-wings" style={{ animationDelay: `${i * -0.23}s` }} d="M-10-3q6-5 10 3 4-8 10-3" fill="none" stroke="#b8436a" strokeWidth="2.4" strokeLinecap="round" />
        </g></g>
      ))}
    </>
  ),
  lanterns: (
    <>
      <g className="life-glow" fill="#fff1c4">{LANTERNS.map(([x, y, s]) => <ellipse key={y} cx={x} cy={y + 8 * s} rx={9 * s} ry={12 * s} />)}</g>
      {([[88, 0.42], [150, 0.5], [28, 0.36], [214, 0.44], [112, 0.32]] as const).map(([x, s], i) => (
        <g key={x} className="life-rise" style={{ animationDuration: '19s', animationDelay: `${i * -3.8}s` }}>
          <path d="M-15-20q15-10 30 0l-4 40h-22z" fill="#fbc27c" transform={`translate(${x} 332) scale(${s})`} /><path d="M-9 4q9-10 18 0l-2 14H-7z" fill="#fff1c4" transform={`translate(${x} 332) scale(${s})`} />
        </g>
      ))}
    </>
  ),
  trumpet: (
    <>
      <Confetti count={18} />
      <g fill="#fffdf8">{([[196, 104], [214, 176], [134, 92]] as const).map(([x, y], i) => <Spark key={x} x={x} y={y} wait={i * -1.6} />)}</g>
    </>
  ),
}

/** One firework: long rays, short ones between them, and a dot at every tip. */
function Burst({ x, y, r, color, tips }: { x: number; y: number; r: number; color: string; tips: string }) {
  return (
    <g transform={`translate(${x} ${y})`} filter={cut}>
      {turns(12).map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d={`M0 ${-r * 0.2}q${r * 0.09} ${-r * 0.4} 0 ${-r * 0.66}-${r * 0.09} ${r * 0.26} 0 ${r * 0.66}z`} fill={color} />
          <circle cy={-r} r={r * 0.07} fill={tips} />
          <path d={`M0 ${-r * 0.3}q${r * 0.06} ${-r * 0.2} 0 ${-r * 0.36}-${r * 0.06} ${r * 0.16} 0 ${r * 0.36}z`} fill={tips} transform="rotate(15)" />
        </g>
      ))}
    </g>
  )
}

function Lantern({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="34" fill="#fbcf8c" opacity=".22" />
      <g filter={cut}><path d="M-20-24q20-13 40 0l-6 50h-28z" fill="#f4a866" /><path d="M-7-28q7-4 14 0l-3 54h-8z" fill="#fbc27c" /></g>
      <path d="M-11 10q11-20 22 0l-2 14H-9z" fill="#ffe9ae" /><rect x="-15" y="24" width="30" height="5" rx="2" fill="#c9705f" filter={cut} />
    </g>
  )
}
