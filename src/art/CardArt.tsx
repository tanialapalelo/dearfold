import type { ReactNode } from 'react'
import { CARDS, pick } from '../gift/catalog'

const cut = 'url(#cut)'
const turns = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n)

/** Cut-paper scenes, 240 by 320. Every layer throws a small shadow on the one below. */
const ART: Record<string, ReactNode> = {
  pines: (
    <>
      <rect width="240" height="320" fill="#cfdfe3" />
      <circle cx="172" cy="74" r="44" fill="#dfe9e6" />
      <circle cx="172" cy="74" r="29" fill="#fff8e4" filter={cut} />
      <path d="M0 214q58-52 118-14t122-26v146H0z" fill="#b3cac9" filter={cut} />
      <g filter={cut} fill="#7f9f90"><path d="M34 178l18 34H16z" /><path d="M34 196l24 44H10z" /><path d="M214 150l18 34h-36z" /><path d="M214 170l24 48h-48z" /></g>
      <path d="M0 240q80-34 240-4v84H0z" fill="#dfe9e6" filter={cut} />
      <g filter={cut} fill="#567a68"><path d="M184 164l24 44h-48z" /><path d="M184 190l32 58h-64z" /></g>
      <g fill="#29473a"><path d="M108 158l54 82H54z" filter={cut} /><path d="M108 118l42 64H66z" filter={cut} /><path d="M108 84l30 52H78z" filter={cut} /></g>
      <path d="M0 264q60-40 124-16t116-10v82H0z" fill="#fffdf8" filter={cut} />
      <path d="M108 62l6 13 14 1-11 9 4 14-13-8-13 8 4-14-11-9 14-1z" fill="#dda63e" filter={cut} />
      <g fill="#fff"><circle cx="40" cy="60" r="3" /><circle cx="78" cy="34" r="2.4" /><circle cx="128" cy="40" r="2" /><circle cx="22" cy="116" r="2.4" /><circle cx="216" cy="120" r="3" /><circle cx="64" cy="106" r="2" /></g>
    </>
  ),
  wreath: (
    <>
      <rect width="240" height="320" fill="#f1dfca" />
      <g filter={cut} fill="#29473a">{turns(22).map((a) => <path key={a} d="M120 62q16 18 0 44-16-26 0-44z" transform={`rotate(${a} 120 146) rotate(24 120 84)`} />)}</g>
      <g filter={cut} fill="#5f8a73">{turns(18).map((a) => <path key={a} d="M120 74q10 13 0 32-10-19 0-32z" transform={`rotate(${a + 8} 120 146) rotate(-28 120 90)`} />)}</g>
      <g filter={cut} fill="#c0313c">{turns(7).map((a) => <g key={a} transform={`rotate(${a + 20} 120 146)`}><circle cx="116" cy="84" r="6" /><circle cx="126" cy="88" r="5" /></g>)}</g>
      <g filter={cut} fill="#b2202e"><path d="M116 214l-24 62 18-6 8 14 10-68zM124 214l24 62-18-6-8 14-10-68z" /><path d="M120 212c-22-30-58-24-54 0s34 20 54 4zM120 212c22-30 58-24 54 0s-34 20-54 4z" /><rect x="110" y="202" width="20" height="20" rx="6" fill="#d0414c" /></g>
    </>
  ),
  candles: (
    <>
      <rect width="240" height="320" fill="#1f3c34" />
      {([[60, 150], [120, 112], [180, 166]] as const).map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y - 24} r="46" fill="#f6c667" opacity=".1" /><circle cx={x} cy={y - 24} r="28" fill="#f6c667" opacity=".14" />
          <g filter={cut}><rect x={x - 14} y={y} width="28" height="180" fill="#f7ead2" /><path d={`M${x - 14} ${y}h28v18q-5 12-9 0t-9 6-10-4z`} fill="#fffaf0" /></g>
          <path d={`M${x} ${y - 48}q19 26 0 44-19-18 0-44z`} fill="#efa93c" filter={cut} /><path d={`M${x} ${y - 30}q8 14 0 23-8-9 0-23z`} fill="#fff1c4" />
        </g>
      ))}
      <path d="M0 258q120-34 240 0v62H0z" fill="#a51d2a" filter={cut} />
      <g fill="#5f8a73" filter={cut}>{turns(9).map((a) => <path key={a} d="M0 0q14 7 30 0-16-9-30 0z" transform={`translate(${28 + a * 0.52} ${262 - Math.sin((a / 320) * Math.PI) * 14}) rotate(${a % 80 ? -24 : 22})`} />)}</g>
      <path d="M0 286q120-30 240 0v34H0z" fill="#c0313c" filter={cut} />
    </>
  ),
  cottage: (
    <>
      <rect width="240" height="320" fill="#44587a" />
      <path d="M0 200q50-50 110-24t130-30v174H0z" fill="#5d7192" filter={cut} />
      <g fill="#fff"><circle cx="40" cy="50" r="3.6" /><circle cx="190" cy="40" r="4" /><circle cx="120" cy="66" r="2.6" /><circle cx="212" cy="104" r="3.4" /><circle cx="26" cy="122" r="3" /><circle cx="76" cy="26" r="2.4" /><circle cx="156" cy="96" r="2" /></g>
      <g filter={cut} fill="#2a4a45"><path d="M212 160l24 52h-48z" /><path d="M212 186l30 66h-60z" /><path d="M28 176l20 44H8z" /><path d="M28 200l26 56H2z" /></g>
      <rect x="146" y="112" width="18" height="40" fill="#7f382d" filter={cut} /><rect x="142" y="106" width="26" height="10" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="70" y="166" width="104" height="96" fill="#a64b3c" /></g>
      <path d="M50 176l72-66 72 66q-10 9-20 1-9 11-20 1-10 12-22 1-10 10-21 0-10 10-20-1-10 11-20 1-9 7-21-3z" fill="#fffdf8" filter={cut} />
      <g filter={cut} fill="#f8d17c"><rect x="82" y="192" width="24" height="28" /><rect x="138" y="192" width="24" height="28" /></g>
      <path d="M94 192v28M82 206h24M150 192v28M138 206h24" stroke="#7f382d" strokeWidth="2.6" />
      <path d="M110 262v-34q12-14 24 0v34z" fill="#532a22" filter={cut} /><circle cx="129" cy="246" r="2" fill="#f8d17c" />
      <path d="M0 256q90-24 240 4v60H0z" fill="#fffdf8" filter={cut} /><path d="M106 256q16 22-4 64h40q0-36-8-64z" fill="#dbe5ee" />
    </>
  ),
  baubles: (
    <>
      <rect width="240" height="320" fill="#c6d4c0" />
      <g fill="#29473a" filter={cut}>{turns(13).map((a) => <path key={a} d="M0-10q9 24 0 52-9-28 0-52z" transform={`translate(${a * 0.72 - 6} ${a % 55 > 25 ? 4 : -4}) rotate(${(a % 40) - 20})`} />)}</g>
      {([[66, 156, '#b2202e', '#d9606a'], [126, 226, '#d79a2f', '#f1c772'], [186, 134, '#29473a', '#5f8a73']] as const).map(([x, y, base, light]) => (
        <g key={x}>
          <path d={`M${x} 0V${y - 38}`} stroke="#2b2422" strokeWidth="1.6" />
          <g filter={cut}><rect x={x - 7} y={y - 44} width="14" height="13" rx="2" fill="#a37b32" /><circle cx={x} cy={y} r="35" fill={base} /></g>
          <path d={`M${x - 34} ${y - 6}q34 20 68 0l-1 14q-33 19-66 0z`} fill="#fffdf8" filter={cut} />
          <path d={`M${x - 24} ${y - 17}q5-12 16-14`} stroke={light} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      ))}
    </>
  ),
  star: (
    <>
      <rect width="240" height="320" fill="#8a1b29" />
      <g filter={cut} fill="#a52a38">{turns(12).map((a) => <path key={a} d="M116 158l4-140 4 140z" transform={`rotate(${a} 120 158)`} />)}</g>
      <path d="M120 58l24 72 76 1-61 46 22 73-61-44-61 44 22-73-61-46 76-1z" fill="#f3ddb0" filter={cut} />
      <path d="M120 92l16 49 52 1-42 31 15 50-41-30-41 30 15-50-42-31 52-1z" fill="#dda63e" filter={cut} />
      <path d="M120 124l8 26 27 1-22 16 8 26-21-16-21 16 8-26-22-16 27-1z" fill="#fff1c4" filter={cut} />
    </>
  ),
  birthday: (
    <>
      <rect width="240" height="320" fill="#f3d5c1" />
      <g filter={cut}>{([[36, 62, '#c4616a'], [200, 52, '#5f8a73'], [70, 30, '#dda63e'], [170, 90, '#dda63e'], [24, 130, '#5f8a73'], [216, 128, '#c4616a']] as const).map(([x, y, c]) => <rect key={x} x={x} y={y} width="10" height="10" fill={c} transform={`rotate(${x} ${x} ${y})`} />)}</g>
      <ellipse cx="120" cy="270" rx="92" ry="13" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="46" y="194" width="148" height="72" fill="#c4616a" /></g>
      <path d="M46 194h148v18q-12 17-25 0-12 17-25 0-12 17-24 0-12 17-25 0-12 17-25 0-12 15-24 0z" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="72" y="144" width="96" height="52" fill="#e79a94" /></g>
      <path d="M72 144h96v13q-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 11-16 0z" fill="#fffdf8" filter={cut} />
      {([[96, '#29473a'], [120, '#b2202e'], [144, '#29473a']] as const).map(([x, c]) => <g key={x} filter={cut}><rect x={x - 4} y="108" width="8" height="37" fill={c} /><path d={`M${x} 80q11 15 0 25-11-10 0-25z`} fill="#efa93c" /></g>)}
    </>
  ),
  love: (
    <>
      <rect width="240" height="320" fill="#e9beb7" />
      {([['#d98a88', 1.28], ['#b2202e', 1], ['#d0505a', 0.72], ['#f0a9a6', 0.45], ['#fff1ea', 0.2]] as const).map(([c, s]) => (
        <path key={c} d="M0 74C-92 8-66-66 0-28 66-66 92 8 0 74z" transform={`translate(120 156) scale(${s})`} fill={c} filter={cut} />
      ))}
    </>
  ),
  thanks: (
    <>
      <rect width="240" height="320" fill="#d9e0c3" />
      <path d="M0 268q120-26 240 0v52H0z" fill="#b9c79c" filter={cut} />
      <path d="M117 294V150h7v144z" fill="#4f6f4a" filter={cut} />
      <g filter={cut} fill="#6e8b6a"><path d="M120 244q-50-2-60-52 50 2 60 52z" /><path d="M121 220q46-6 54-54-48 6-54 54z" /></g>
      <g filter={cut} fill="#d58e27">{turns(10).map((a) => <ellipse key={a} cx="120" cy="66" rx="14" ry="33" transform={`rotate(${a} 120 112)`} />)}</g>
      <g filter={cut} fill="#efb346">{turns(10).map((a) => <ellipse key={a} cx="120" cy="76" rx="11" ry="25" transform={`rotate(${a + 18} 120 112)`} />)}</g>
      <circle cx="120" cy="112" r="20" fill="#6d3820" filter={cut} /><circle cx="120" cy="112" r="11" fill="#8a4c2c" filter={cut} />
    </>
  ),
  because: (
    <>
      <rect width="240" height="320" fill="#b9d5de" />
      <g fill="#f7d58c" filter={cut}>{turns(16).map((a) => <path key={a} d="M112 88l8-24 8 24z" transform={`rotate(${a} 120 144)`} />)}</g>
      <circle cx="120" cy="144" r="48" fill="#efb346" filter={cut} />
      <path d="M22 206q4-30 36-24 12-28 42-13 30-8 34 21 24 2 22 18z" fill="#fffdf8" filter={cut} /><path d="M150 104q3-20 24-16 9-18 28-8 20-5 22 14 14 2 14 12z" fill="#fffdf8" filter={cut} />
      <path d="M0 248q80-34 240 4v68H0z" fill="#88a37f" filter={cut} /><path d="M0 284q110-34 240-6v42H0z" fill="#5f8062" filter={cut} />
    </>
  ),
  blank: (
    <>
      <rect width="240" height="320" fill="#fdf8ec" />
      <rect x="17" y="17" width="206" height="286" fill="none" stroke="#d9ccb0" strokeWidth="1.4" />
      <rect x="22" y="22" width="196" height="276" fill="none" stroke="#e8dec8" />
    </>
  ),
}

/**
 * What moves on a card. It is a drawing of its own on top of the scene, so the
 * browser does not have to cut the whole scene out again for every frame.
 */
const LIFE: Record<string, ReactNode> = {
  pines: <Snow count={26} />,
  cottage: (
    <>
      {[0, 1, 2].map((i) => <circle key={i} className="life-smoke" cx="155" cy="100" r="7" fill="#e9eef5" style={{ animationDelay: `${i * -1.5}s` }} />)}
      <g className="life-glow" fill="#ffe39c"><rect x="82" y="192" width="24" height="28" /><rect x="138" y="192" width="24" height="28" /></g>
      <Snow count={22} />
    </>
  ),
  wreath: <Snow count={14} />,
  candles: (
    <>
      {([[60, 150], [120, 112], [180, 166]] as const).map(([x, y], i) => (
        <g key={x} style={{ animationDelay: `${i * -0.7}s` }} className="life-flame">
          <circle cx={x} cy={y - 24} r="34" fill="#f9cf7a" opacity=".16" />
          <path d={`M${x} ${y - 50}q18 27 0 46-18-19 0-46z`} fill="#f6b94f" /><path d={`M${x} ${y - 31}q8 14 0 23-8-9 0-23z`} fill="#fff6d8" />
        </g>
      ))}
    </>
  ),
  baubles: <g fill="#fff">{([[54, 140], [114, 210], [174, 118]] as const).map(([x, y], i) => <Spark key={x} x={x} y={y} wait={i * 1.3} />)}</g>,
  star: <g fill="#fff6d8">{([[120, 62], [193, 131], [59, 130], [165, 248], [78, 247], [120, 160]] as const).map(([x, y], i) => <Spark key={i} x={x} y={y} wait={i * 0.8} />)}</g>,
  birthday: (
    <>
      {[96, 120, 144].map((x, i) => (
        <g key={x} style={{ animationDelay: `${i * -0.6}s` }} className="life-flame">
          <path d={`M${x} 79q12 16 0 27-12-11 0-27z`} fill="#f9bf55" /><path d={`M${x} 90q5 9 0 14-5-5 0-14z`} fill="#fff6d8" />
        </g>
      ))}
    </>
  ),
  love: <path className="life-beat" d="M0 74C-92 8-66-66 0-28 66-66 92 8 0 74z" fill="#fff1ea" />,
}

/** Each flake has its own size, place, speed and drift. */
function Snow({ count }: { count: number }) {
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

function Spark({ x, y, wait }: { x: number; y: number; wait: number }) {
  return <path className="life-spark" d={`M${x} ${y - 9}q1.4 7.6 9 9-7.6 1.4-9 9-1.4-7.6-9-9 7.6-1.4 9-9z`} style={{ animationDelay: `${wait}s` }} />
}

/**
 * The front of a card. It fills the width it gets.
 * `alive` lets snow fall and candles burn: only for one large card at a time.
 */
export function CardArt({ id, label, alive = false }: { id: string; label?: string; alive?: boolean }) {
  const card = pick(CARDS, id)
  return (
    <span className="card-art">
      {/* A little is trimmed off, because the cut edges move by a few units. */}
      <svg viewBox="4.5 6 231 308" role="img" aria-label={label ?? `${card.name} card`}>
        {ART[card.id]}
        <rect width="240" height="320" filter="url(#fibres)" />
      </svg>
      {alive && LIFE[card.id] && <svg className="card-life" viewBox="4.5 6 231 308" aria-hidden="true">{LIFE[card.id]}</svg>}
    </span>
  )
}

/** Render once per page: how paper looks when it is cut and laid on paper. */
export function ArtDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="defs">
      <defs>
        {/* Scissors never cut a perfect line, and paper has a lit edge and a shadow. */}
        <filter id="cut" x="-20%" y="-20%" width="140%" height="150%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".034" numOctaves="2" seed="8" result="hand" />
          <feDisplacementMap in="SourceGraphic" in2="hand" scale="6" xChannelSelector="R" yChannelSelector="G" result="shape" />
          <feOffset in="shape" dy="1" result="lower" />
          <feComposite in="shape" in2="lower" operator="out" result="rim" />
          <feColorMatrix in="rim" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .96  0 0 0 .42 0" result="lit" />
          <feDropShadow in="shape" dx=".5" dy="1" stdDeviation=".5" floodColor="#160c1c" floodOpacity=".42" result="near" />
          <feDropShadow in="shape" dx="1.4" dy="4.4" stdDeviation="3.2" floodColor="#160c1c" floodOpacity=".3" result="far" />
          <feMerge><feMergeNode in="far" /><feMergeNode in="near" /><feMergeNode in="lit" /></feMerge>
        </filter>
        {/* The tooth of thick paper, lit from the top left. */}
        <filter id="fibres" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".55 .8" numOctaves="3" seed="3" result="tooth" />
          <feDiffuseLighting in="tooth" surfaceScale=".4" lightingColor="#fff" result="light">
            <feDistantLight azimuth="225" elevation="58" />
          </feDiffuseLighting>
          <feColorMatrix in="light" values="0 0 0 0 .12  0 0 0 0 .07  0 0 0 0 .1  -1.1 0 0 0 1" />
        </filter>
      </defs>
    </svg>
  )
}
