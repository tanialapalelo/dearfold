import type { ReactNode } from 'react'
import { CARDS, pick } from '../gift/catalog'

const cut = 'url(#cut)'
const turns = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n)

/** Cut-paper scenes, 240 by 320. Every layer throws a small shadow on the one below. */
const ART: Record<string, ReactNode> = {
  pines: (
    <>
      <rect width="240" height="320" fill="#fbd5da" />
      <circle cx="166" cy="84" r="62" fill="#fde3e0" /><circle cx="166" cy="84" r="46" fill="#feeedd" />
      <circle cx="166" cy="84" r="30" fill="#fffaf0" filter={cut} />
      <path d="M-6 92q2-15 18-13 7-17 25-9 17-8 22 8 15 0 15 14z" fill="#fff" filter={cut} /><path d="M168 122q2-11 14-10 6-12 19-6 13-6 17 6 12 0 12 10z" fill="#fff" filter={cut} />
      <path d="M0 200q36-52 78-30 34-46 74-10 40-26 88 14v146H0z" fill="#d3d6f0" filter={cut} />
      <path d="M0 224q70-38 130-14t110-14v124H0z" fill="#e2e8f8" filter={cut} />
      <g transform="translate(206 136) scale(0.62)"><path d="M-4 96h8v18h-8z" fill="#c99a86" filter={cut} /><path d="M0 34q8 34 40 62-40 12-80 0 32-28 40-62z" fill="#a9cdbd" filter={cut} /><path d="M0 12q7 28 30 48-30 11-60 0 23-20 30-48z" fill="#a9cdbd" filter={cut} /><path d="M0-14q6 22 20 38-20 9-40 0 14-16 20-38z" fill="#a9cdbd" filter={cut} /><g fill="#fff" filter={cut}><path d="M0-14q5 18 12 27-6 5-10 1-6 6-13-1 7-10 11-27z" /><path d="M-24 55q6 4 11-3 5 6 11 1l-20-17q-1 10-8 17zM30 60q-8 1-11-6-4 5-9 1l8-17q4 13 12 22zM-40 96q9 3 14-4 6 6 12 1l-13-17q-4 12-13 20zM40 96q-9 3-14-4-6 5-11 1l12-17q5 12 13 20z" /></g></g><g transform="translate(36 146) scale(0.66)"><path d="M-4 96h8v18h-8z" fill="#c99a86" filter={cut} /><path d="M0 34q8 34 40 62-40 12-80 0 32-28 40-62z" fill="#a9cdbd" filter={cut} /><path d="M0 12q7 28 30 48-30 11-60 0 23-20 30-48z" fill="#a9cdbd" filter={cut} /><path d="M0-14q6 22 20 38-20 9-40 0 14-16 20-38z" fill="#a9cdbd" filter={cut} /><g fill="#fff" filter={cut}><path d="M0-14q5 18 12 27-6 5-10 1-6 6-13-1 7-10 11-27z" /><path d="M-24 55q6 4 11-3 5 6 11 1l-20-17q-1 10-8 17zM30 60q-8 1-11-6-4 5-9 1l8-17q4 13 12 22zM-40 96q9 3 14-4 6 6 12 1l-13-17q-4 12-13 20zM40 96q-9 3-14-4-6 5-11 1l12-17q5 12 13 20z" /></g></g><g transform="translate(172 150) scale(0.8)"><path d="M-4 96h8v18h-8z" fill="#c99a86" filter={cut} /><path d="M0 34q8 34 40 62-40 12-80 0 32-28 40-62z" fill="#8dbba6" filter={cut} /><path d="M0 12q7 28 30 48-30 11-60 0 23-20 30-48z" fill="#8dbba6" filter={cut} /><path d="M0-14q6 22 20 38-20 9-40 0 14-16 20-38z" fill="#8dbba6" filter={cut} /><g fill="#fff" filter={cut}><path d="M0-14q5 18 12 27-6 5-10 1-6 6-13-1 7-10 11-27z" /><path d="M-24 55q6 4 11-3 5 6 11 1l-20-17q-1 10-8 17zM30 60q-8 1-11-6-4 5-9 1l8-17q4 13 12 22zM-40 96q9 3 14-4 6 6 12 1l-13-17q-4 12-13 20zM40 96q-9 3-14-4-6 5-11 1l12-17q5 12 13 20z" /></g></g>
      <path d="M0 254q80-32 240-6v72H0z" fill="#f1f4fd" filter={cut} />
      <g transform="translate(104 122) scale(1.32)"><path d="M-4 96h8v18h-8z" fill="#c99a86" filter={cut} /><path d="M0 34q8 34 40 62-40 12-80 0 32-28 40-62z" fill="#74a891" filter={cut} /><path d="M0 12q7 28 30 48-30 11-60 0 23-20 30-48z" fill="#74a891" filter={cut} /><path d="M0-14q6 22 20 38-20 9-40 0 14-16 20-38z" fill="#74a891" filter={cut} /><g fill="#fff" filter={cut}><path d="M0-14q5 18 12 27-6 5-10 1-6 6-13-1 7-10 11-27z" /><path d="M-24 55q6 4 11-3 5 6 11 1l-20-17q-1 10-8 17zM30 60q-8 1-11-6-4 5-9 1l8-17q4 13 12 22zM-40 96q9 3 14-4 6 6 12 1l-13-17q-4 12-13 20zM40 96q-9 3-14-4-6 5-11 1l12-17q5 12 13 20z" /></g></g>
      <path d="M104 78l7 15 16 2-12 11 4 16-15-9-15 9 4-16-12-11 16-2z" fill="#f9cb6a" filter={cut} />
      <path d="M0 280q60-32 124-12t116-8v60H0z" fill="#fff" filter={cut} />
      <g fill="#fff"><circle cx="40" cy="46" r="3" /><circle cx="82" cy="30" r="2.4" /><circle cx="128" cy="36" r="2" /><circle cx="20" cy="126" r="2.4" /><circle cx="222" cy="112" r="3" /><circle cx="62" cy="122" r="2" /></g>
      <Words x={120} y={50} size={24} color="#b8436a" under="#fff">Merry Christmas</Words>
    </>
  ),
  wreath: (
    <>
      <rect width="240" height="320" fill="#fdeef0" />
      <g filter={cut} fill="#6fa08a">{turns(22).map((a) => <path key={a} d="M120 62q16 18 0 44-16-26 0-44z" transform={`rotate(${a} 120 146) rotate(24 120 84)`} />)}</g>
      <g filter={cut} fill="#a3c9b0">{turns(18).map((a) => <path key={a} d="M120 74q10 13 0 32-10-19 0-32z" transform={`rotate(${a + 8} 120 146) rotate(-28 120 90)`} />)}</g>
      <g filter={cut} fill="#e07a94">{turns(7).map((a) => <g key={a} transform={`rotate(${a + 20} 120 146)`}><circle cx="116" cy="84" r="6" /><circle cx="126" cy="88" r="5" /></g>)}</g>
      <g filter={cut} fill="#d9607f"><path d="M116 214l-24 62 18-6 8 14 10-68zM124 214l24 62-18-6-8 14-10-68z" /><path d="M120 212c-22-30-58-24-54 0s34 20 54 4zM120 212c22-30 58-24 54 0s-34 20-54 4z" /><rect x="110" y="202" width="20" height="20" rx="6" fill="#ea91a6" /></g>
      <Words x={120} y={160} size={36} color="#b8436a" under="#fff">Joy</Words>
    </>
  ),
  candles: (
    <>
      <rect width="240" height="320" fill="#b4b3e0" />
      {([[60, 150], [120, 112], [180, 166]] as const).map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y - 24} r="46" fill="#f6c667" opacity=".1" /><circle cx={x} cy={y - 24} r="28" fill="#f6c667" opacity=".14" />
          <g filter={cut}><rect x={x - 14} y={y} width="28" height="180" fill="#f7ead2" /><path d={`M${x - 14} ${y}h28v18q-5 12-9 0t-9 6-10-4z`} fill="#fffaf0" /></g>
          <path d={`M${x} ${y - 48}q19 26 0 44-19-18 0-44z`} fill="#fbc55c" filter={cut} /><path d={`M${x} ${y - 30}q8 14 0 23-8-9 0-23z`} fill="#fff1c4" />
        </g>
      ))}
      <path d="M0 258q120-34 240 0v62H0z" fill="#d9708b" filter={cut} />
      <g fill="#a3c9b0" filter={cut}>{turns(9).map((a) => <path key={a} d="M0 0q14 7 30 0-16-9-30 0z" transform={`translate(${28 + a * 0.52} ${262 - Math.sin((a / 320) * Math.PI) * 14}) rotate(${a % 80 ? -24 : 22})`} />)}</g>
      <path d="M0 286q120-30 240 0v34H0z" fill="#e07a94" filter={cut} />
      <Words x={120} y={46} size={24} color="#fffaf0" under="#8d8ac8">Merry Christmas</Words>
    </>
  ),
  cottage: (
    <>
      <rect width="240" height="320" fill="#a9bce6" />
      <path d="M0 200q50-50 110-24t130-30v174H0z" fill="#c0cff0" filter={cut} />
      <g fill="#fff"><circle cx="40" cy="50" r="3.6" /><circle cx="190" cy="40" r="4" /><circle cx="120" cy="66" r="2.6" /><circle cx="212" cy="104" r="3.4" /><circle cx="26" cy="122" r="3" /><circle cx="76" cy="26" r="2.4" /><circle cx="156" cy="96" r="2" /></g>
      <g filter={cut} fill="#7ba79a"><path d="M212 160l24 52h-48z" /><path d="M212 186l30 66h-60z" /><path d="M28 176l20 44H8z" /><path d="M28 200l26 56H2z" /></g>
      <rect x="146" y="112" width="18" height="40" fill="#c06f86" filter={cut} /><rect x="142" y="106" width="26" height="10" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="70" y="166" width="104" height="96" fill="#f0a5ae" /></g>
      <path d="M50 176l72-66 72 66q-10 9-20 1-9 11-20 1-10 12-22 1-10 10-21 0-10 10-20-1-10 11-20 1-9 7-21-3z" fill="#fffdf8" filter={cut} />
      <g filter={cut} fill="#ffe09a"><rect x="82" y="192" width="24" height="28" /><rect x="138" y="192" width="24" height="28" /></g>
      <path d="M94 192v28M82 206h24M150 192v28M138 206h24" stroke="#c06f86" strokeWidth="2.6" />
      <path d="M110 262v-34q12-14 24 0v34z" fill="#b05f7b" filter={cut} /><circle cx="129" cy="246" r="2" fill="#ffe09a" />
      <path d="M0 256q90-24 240 4v60H0z" fill="#fffdf8" filter={cut} /><path d="M106 256q16 22-4 64h40q0-36-8-64z" fill="#dbe5ee" />
      <Words x={120} y={54} size={24} color="#fffaf0" under="#7f97cf">Merry Christmas</Words>
    </>
  ),
  baubles: (
    <>
      <rect width="240" height="320" fill="#e4f0dd" />
      <g fill="#6fa08a" filter={cut}>{turns(13).map((a) => <path key={a} d="M0-10q9 24 0 52-9-28 0-52z" transform={`translate(${a * 0.72 - 6} ${a % 55 > 25 ? 4 : -4}) rotate(${(a % 40) - 20})`} />)}</g>
      {([[66, 156, '#d9607f', '#f6a9b9'], [126, 226, '#f3bf5c', '#f1c772'], [186, 134, '#6fa08a', '#a3c9b0']] as const).map(([x, y, base, light]) => (
        <g key={x}>
          <path d={`M${x} 0V${y - 38}`} stroke="#c99a72" strokeWidth="1.6" />
          <g filter={cut}><rect x={x - 7} y={y - 44} width="14" height="13" rx="2" fill="#dcb466" /><circle cx={x} cy={y} r="35" fill={base} /></g>
          <path d={`M${x - 34} ${y - 6}q34 20 68 0l-1 14q-33 19-66 0z`} fill="#fffdf8" filter={cut} />
          <path d={`M${x - 24} ${y - 17}q5-12 16-14`} stroke={light} strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <Words x={120} y={290} size={24} color="#4f8570" under="#fff">Merry Christmas</Words>
    </>
  ),
  star: (
    <>
      <rect width="240" height="320" fill="#f7bccb" />
      <g filter={cut} fill="#fad0da">{turns(12).map((a) => <path key={a} d="M116 158l4-140 4 140z" transform={`rotate(${a} 120 158)`} />)}</g>
      <path d="M120 58l24 72 76 1-61 46 22 73-61-44-61 44 22-73-61-46 76-1z" fill="#f3ddb0" filter={cut} />
      <path d="M120 92l16 49 52 1-42 31 15 50-41-30-41 30 15-50-42-31 52-1z" fill="#f6c55f" filter={cut} />
      <path d="M120 124l8 26 27 1-22 16 8 26-21-16-21 16 8-26-22-16 27-1z" fill="#fff1c4" filter={cut} />
      <Words x={120} y={294} size={30} color="#b8436a" under="#fff">Shine on</Words>
    </>
  ),
  birthday: (
    <>
      <rect width="240" height="320" fill="#d5e8f6" />
      <g filter={cut}>{([[30, 104, '#e58aa0'], [204, 98, '#a3c9b0'], [62, 124, '#f6c55f'], [170, 90, '#f6c55f'], [24, 130, '#a3c9b0'], [216, 128, '#e58aa0']] as const).map(([x, y, c]) => <rect key={x} x={x} y={y} width="10" height="10" fill={c} transform={`rotate(${x} ${x} ${y})`} />)}</g>
      <ellipse cx="120" cy="270" rx="92" ry="13" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="46" y="194" width="148" height="72" fill="#e58aa0" /></g>
      <path d="M46 194h148v18q-12 17-25 0-12 17-25 0-12 17-24 0-12 17-25 0-12 17-25 0-12 15-24 0z" fill="#fffdf8" filter={cut} />
      <g filter={cut}><rect x="72" y="144" width="96" height="52" fill="#f6b9c2" /></g>
      <path d="M72 144h96v13q-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 13-16 0-8 11-16 0z" fill="#fffdf8" filter={cut} />
      {([[96, '#6fa08a'], [120, '#d9607f'], [144, '#6fa08a']] as const).map(([x, c]) => <g key={x} filter={cut}><rect x={x - 4} y="108" width="8" height="37" fill={c} /><path d={`M${x} 80q11 15 0 25-11-10 0-25z`} fill="#fbc55c" /></g>)}
      <Words x={120} y={56} size={26} color="#b8436a" under="#fff">Happy birthday</Words>
    </>
  ),
  love: (
    <>
      <rect width="240" height="320" fill="#fde3e7" />
      {([['#f3b3c0', 1.28], ['#d9607f', 1], ['#ee92a8', 0.72], ['#fac9d2', 0.45], ['#fff1ea', 0.2]] as const).map(([c, s]) => (
        <path key={c} d="M0 74C-92 8-66-66 0-28 66-66 92 8 0 74z" transform={`translate(120 156) scale(${s})`} fill={c} filter={cut} />
      ))}
      <Words x={120} y={62} size={33} color="#b8436a" under="#fff">With love</Words>
    </>
  ),
  thanks: (
    <>
      <rect width="240" height="320" fill="#ecf4d8" />
      <path d="M0 268q120-26 240 0v52H0z" fill="#cfe0b2" filter={cut} />
      <g transform="translate(26 62) scale(.79)">
      <path d="M117 294V150h7v144z" fill="#86b080" filter={cut} />
      <g filter={cut} fill="#a0c598"><path d="M120 244q-50-2-60-52 50 2 60 52z" /><path d="M121 220q46-6 54-54-48 6-54 54z" /></g>
      <g filter={cut} fill="#f5b957">{turns(10).map((a) => <ellipse key={a} cx="120" cy="66" rx="14" ry="33" transform={`rotate(${a} 120 112)`} />)}</g>
      <g filter={cut} fill="#fbd273">{turns(10).map((a) => <ellipse key={a} cx="120" cy="76" rx="11" ry="25" transform={`rotate(${a + 18} 120 112)`} />)}</g>
      <circle cx="120" cy="112" r="20" fill="#b07a5a" filter={cut} /><circle cx="120" cy="112" r="11" fill="#c99672" filter={cut} />
      </g>
      <Words x={120} y={54} size={33} color="#4f8570" under="#fff">Thank you</Words>
    </>
  ),
  because: (
    <>
      <rect width="240" height="320" fill="#cfe6f5" />
      <g fill="#f7d58c" filter={cut}>{turns(16).map((a) => <path key={a} d="M112 88l8-24 8 24z" transform={`rotate(${a} 120 144)`} />)}</g>
      <circle cx="120" cy="144" r="48" fill="#fbd273" filter={cut} />
      <path d="M22 206q4-30 36-24 12-28 42-13 30-8 34 21 24 2 22 18z" fill="#fffdf8" filter={cut} /><path d="M150 104q3-20 24-16 9-18 28-8 20-5 22 14 14 2 14 12z" fill="#fffdf8" filter={cut} />
      <path d="M0 248q80-34 240 4v68H0z" fill="#bcd8a8" filter={cut} /><path d="M0 284q110-34 240-6v42H0z" fill="#9cc495" filter={cut} />
      <Words x={120} y={52} size={29} color="#4a78ad" under="#fff">Just because</Words>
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
  baubles: <g fill="#fff">{([[54, 140], [114, 210], [174, 118], [84, 172], [146, 240], [204, 148], [30, 70], [118, 96]] as const).map(([x, y], i) => <Spark key={x} x={x} y={y} wait={i * -0.6} />)}</g>,
  star: <g fill="#fff6d8">{([[120, 62], [193, 131], [59, 130], [165, 248], [78, 247], [120, 160]] as const).map(([x, y], i) => <Spark key={i} x={x} y={y} wait={i * 0.8} />)}</g>,
  birthday: (
    <>
      {[96, 120, 144].map((x, i) => (
        <g key={x} style={{ animationDelay: `${i * -0.6}s` }} className="life-flame">
          <path d={`M${x} 79q12 16 0 27-12-11 0-27z`} fill="#f9bf55" /><path d={`M${x} 90q5 9 0 14-5-5 0-14z`} fill="#fff6d8" />
        </g>
      ))}
      <Confetti count={18} />
    </>
  ),
  love: (
    <>
      <path className="life-beat" d="M0 74C-92 8-66-66 0-28 66-66 92 8 0 74z" fill="#fff1ea" />
      {([[30, 7, '#ee92a8'], [58, 5, '#d9607f'], [92, 4, '#f3b3c0'], [150, 4.6, '#ee92a8'], [184, 6, '#f3b3c0'], [212, 7.4, '#d9607f'], [44, 4, '#f3b3c0'], [200, 4, '#ee92a8']] as const).map(([x, size, color], i) => (
        <g key={x} className="life-rise" style={{ animationDelay: `${i * -1.15}s` }}>
          <path d="M0 9C-14-1-9-12 0-5 9-12 14-1 0 9z" fill={color} transform={`translate(${x} 326) scale(${size / 6})`} />
        </g>
      ))}
    </>
  ),
  thanks: (
    <>
      <Petals count={9} />
      <Butterfly x={176} y={150} size={1} color="#e58aa0" light="#f9ccd5" wait={0} />
      <Butterfly x={62} y={210} size={0.72} color="#8fb0df" light="#dfecfb" wait={-4} />
    </>
  ),
  because: (
    <>
      <circle className="life-sun" cx="120" cy="131" r="30" fill="#fff1c4" />
      <g className="life-cloud" fill="#fffdf8"><path d="M-70 92q2-14 18-12 7-15 24-8 17-7 21 8 14 0 14 12z" /></g>
      <g className="life-cloud slow" fill="#fffdf8"><path d="M-60 122q2-10 13-9 5-11 18-6 12-5 15 6 11 0 11 9z" /></g>
      {([[0, 0, 1], [18, 11, 0.8], [-6, 20, 0.66]] as const).map(([x, y, size], i) => (
        <g key={x} className="life-bird">
          <g transform={`translate(${x - 26} ${226 + y}) scale(${size})`}>
            <path className="life-wings" style={{ animationDelay: `${i * -0.23}s` }} d="M-10-3q6-5 10 3 4-8 10-3" fill="none" stroke="#4a78ad" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        </g>
      ))}
    </>
  ),
  blank: <g fill="#e6bf74">{([[34, 38], [206, 34], [120, 92], [58, 156], [186, 178], [92, 246], [204, 284], [36, 280]] as const).map(([x, y], i) => <Spark key={i} x={x} y={y} wait={i * -0.6} />)}</g>,
}

/** A greeting on the front of a card: the same letters twice, as if cut from two sheets. */
function Words({ x, y, size, color, under, children }: { x: number; y: number; size: number; color: string; under: string; children: string }) {
  const letters = { x, textAnchor: 'middle', fontFamily: 'Borel, cursive', fontSize: size, strokeLinejoin: 'round' } as const
  return (
    <g transform={`rotate(-4 ${x} ${y})`}>
      <text {...letters} y={y + 1.6} fill={under} stroke={under} strokeWidth={size / 7}>{children}</text>
      <text {...letters} y={y} fill={color} stroke={color} strokeWidth={size / 26}>{children}</text>
    </g>
  )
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

/** Falls like snow, but turns over on the way. */
function Confetti({ count }: { count: number }) {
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

function Petals({ count }: { count: number }) {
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

function Butterfly({ x, y, size, color, light, wait }: { x: number; y: number; size: number; color: string; light: string; wait: number }) {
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
          <feDropShadow in="shape" dx=".5" dy="1" stdDeviation=".5" floodColor="#7a4a6a" floodOpacity=".26" result="near" />
          <feDropShadow in="shape" dx="1.4" dy="4.4" stdDeviation="3.2" floodColor="#7a4a6a" floodOpacity=".2" result="far" />
          <feMerge><feMergeNode in="far" /><feMergeNode in="near" /><feMergeNode in="lit" /></feMerge>
        </filter>
        {/* The tooth of thick paper, lit from the top left. */}
        <filter id="fibres" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".55 .8" numOctaves="3" seed="3" result="tooth" />
          <feDiffuseLighting in="tooth" surfaceScale=".26" lightingColor="#fff" result="light">
            <feDistantLight azimuth="225" elevation="58" />
          </feDiffuseLighting>
          <feColorMatrix in="light" values="0 0 0 0 .5  0 0 0 0 .25  0 0 0 0 .36  -1.3 0 0 0 1.12" />
        </filter>
      </defs>
    </svg>
  )
}
