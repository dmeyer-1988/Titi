import { useEffect, useState, type ReactNode } from 'react'
import type { QProps } from './EntoureQ'
import { PART_NAME, PART_WORD, SON_WORD, sameWord, type BodyPart, type NezPart, type OeilPart, type OreillePart, type SensQuestion, type VisagePart } from './sens'
import { Keyboard } from './DicteeQ'
import { playTone } from './audio'

type Q<P extends SensQuestion['part']> = Extract<SensQuestion, { part: P }>

export function SensQ({ q, onAttempt, onSolved }: QProps<SensQuestion>) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(onSolved, 800)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  const finish = (given: string, expected: string, ok: boolean) => { onAttempt(given, expected, ok); if (ok) setDone(true); return ok }
  const p = { done, finish }
  switch (q.part) {
    case 'organes': return <Organes q={q} {...p} />
    case 'role': return <Role q={q} {...p} />
    case 'oeil': case 'oreille': case 'nez': return <Parts q={q} {...p} />
    case 'visage': return <Visage q={q} {...p} />
    case 'illusion': return <Illusion q={q} {...p} />
    case 'sons': return <Sons q={q} {...p} />
  }
}

interface Sub { done: boolean; finish: (given: string, expected: string, ok: boolean) => boolean }

/** Boutons de réponse en texte. */
function Choices({ options, good, done, onPick, wide }: { options: string[]; good: string; done: boolean; onPick: (o: string) => boolean; wide?: boolean }) {
  const [wrong, setWrong] = useState<string[]>([])
  return (
    <div className={wide ? 'crit-answers' : 'answers sens-answers'}>
      {options.map(o => (
        <button key={o} className={'answer' + (wide ? ' crit' : '') + (wrong.includes(o) ? ' wrong' : '') + (done && o === good ? ' right' : '')}
          disabled={done || wrong.includes(o)} onClick={() => { if (!onPick(o)) setWrong(w => [...w, o]) }}>
          {wide ? o : <span className="n small">{o}</span>}
        </button>
      ))}
    </div>
  )
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function Organes({ q, done, finish }: Sub & { q: Q<'organes'> }) {
  return (
    <div className="sens-q">
      <div className="sens-given">{q.icon && <span className="ico">{q.icon}</span>}<span>{cap(q.given)}</span></div>
      <Choices options={q.options.map(cap)} good={cap(q.answer)} done={done} onPick={o => finish(o, cap(q.answer), o === cap(q.answer))} />
    </div>
  )
}

const PIC = { oeil: '👁️', nez: '👃', oreille: '👂' } as const

function Role({ q, done, finish }: Sub & { q: Q<'role'> }) {
  return (
    <div className="sens-q">
      {q.item.pic ? <div className="sens-pic">{PIC[q.item.pic]}</div> : <div className="sens-pic small"><MullerMini /></div>}
      <p className="sens-question">{q.item.q}</p>
      <Choices wide options={q.options} good={q.item.good} done={done} onPick={o => finish(o, q.item.good, o === q.item.good)} />
    </div>
  )
}

// ---------- L'œil et l'oreille ----------

interface Pt { x: number; y: number }
const EYE_POINT: Record<OeilPart, Pt> = { paupiere: { x: 200, y: 50 }, cils: { x: 112, y: 86 }, iris: { x: 240, y: 142 }, pupille: { x: 200, y: 124 } }
const EYE_LABEL: Record<OeilPart, Pt> = { paupiere: { x: 340, y: 26 }, cils: { x: 36, y: 34 }, iris: { x: 360, y: 222 }, pupille: { x: 52, y: 222 } }
const EAR_POINT: Record<OreillePart, Pt> = { pavillon: { x: 52, y: 110 }, lobe: { x: 98, y: 246 }, conduit: { x: 182, y: 156 }, tympan: { x: 255, y: 160 }, osselets: { x: 288, y: 140 }, cochlee: { x: 362, y: 178 }, marteau: { x: 268, y: 126 }, enclume: { x: 292, y: 124 }, etrier: { x: 318, y: 156 } }
const EAR_LABEL: Record<OreillePart, Pt> = { pavillon: { x: 30, y: 28 }, lobe: { x: 40, y: 282 }, conduit: { x: 182, y: 272 }, tympan: { x: 236, y: 30 }, osselets: { x: 330, y: 30 }, cochlee: { x: 432, y: 276 }, marteau: { x: 250, y: 30 }, enclume: { x: 330, y: 30 }, etrier: { x: 300, y: 276 } }
const NEZ_POINT: Record<NezPart, Pt> = { narines: { x: 226, y: 182 }, boutNez: { x: 200, y: 118 }, bouche: { x: 200, y: 238 }, joue: { x: 80, y: 172 } }
const NEZ_LABEL: Record<NezPart, Pt> = { narines: { x: 340, y: 236 }, boutNez: { x: 330, y: 40 }, bouche: { x: 60, y: 236 }, joue: { x: 60, y: 40 } }

function Arrow({ from, to }: { from: Pt; to: Pt }) {
  const dx = to.x - from.x, dy = to.y - from.y, l = Math.hypot(dx, dy)
  const ux = dx / l, uy = dy / l
  const s = { x: from.x + ux * 20, y: from.y + uy * 20 }
  const e = { x: to.x - ux * 3, y: to.y - uy * 3 }
  const h1 = { x: e.x - ux * 12 - uy * 7, y: e.y - uy * 12 + ux * 7 }
  const h2 = { x: e.x - ux * 12 + uy * 7, y: e.y - uy * 12 - ux * 7 }
  return (
    <g className="sens-arrow" pointerEvents="none">
      <line x1={s.x} y1={s.y} x2={e.x} y2={e.y} stroke="#24303F" strokeWidth={4} strokeLinecap="round" />
      <path d={`M${h1.x} ${h1.y} L${e.x} ${e.y} L${h2.x} ${h2.y}`} fill="none" stroke="#24303F" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={from.x} cy={from.y} r={19} fill="#fff" stroke="#24303F" strokeWidth={3} />
      <text x={from.x} y={from.y + 8} textAnchor="middle" fontSize={22} fontWeight={800} fill="#D6453A">?</text>
    </g>
  )
}

/** L'œil, dessiné : chaque partie se touche. */
export function EyeSvg({ onTap, lit, arrow, wrong }: { onTap?: (p: BodyPart | 'blanc') => void; lit?: BodyPart; arrow?: OeilPart; wrong?: string }) {
  const P0 = { x: 70, y: 128 }, P1 = { x: 200, y: 30 }, P2 = { x: 330, y: 128 }
  const B = (t: number) => ({ x: (1 - t) ** 2 * P0.x + 2 * (1 - t) * t * P1.x + t * t * P2.x, y: (1 - t) ** 2 * P0.y + 2 * (1 - t) * t * P1.y + t * t * P2.y })
  const lashes: string[] = []
  for (let i = 1; i < 16; i++) {
    const t = i / 16, a = B(t), b = B(t + 0.01)
    const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy)
    const nx = dy / l, ny = -dx / l
    const tilt = (t - 0.5) * 0.9
    lashes.push(`M${a.x.toFixed(1)} ${a.y.toFixed(1)} q${((nx + tilt) * 8).toFixed(1)} ${(ny * 8).toFixed(1)} ${((nx + tilt * 1.6) * 17).toFixed(1)} ${(ny * 16).toFixed(1)}`)
  }
  const tap = (p: BodyPart | 'blanc') => () => onTap?.(p)
  const hl = (p: BodyPart) => (lit === p ? ' lit' : '') + (wrong === p ? ' miss' : '')
  const almond = 'M70 128 Q200 30 330 128 Q200 215 70 128 Z'
  return (
    <svg className="body-svg" viewBox="0 0 400 250" role="img" aria-label="Un œil">
      <defs>
        <clipPath id="eye-clip"><path d={almond} /></clipPath>
        <radialGradient id="iris-g" cx="50%" cy="50%" r="50%">
          <stop offset="35%" stopColor="#8DAA5B" /><stop offset="80%" stopColor="#5B7A3A" /><stop offset="100%" stopColor="#3C4F27" />
        </radialGradient>
      </defs>
      <rect x="4" y="4" width="392" height="242" rx="26" fill="#F3D9C4" />
      <path d="M40 40 Q200 -10 360 40" fill="none" stroke="#9A6B4F" strokeWidth={10} strokeLinecap="round" opacity={0.5} />
      <path className={'part' + hl('paupiere')} d="M40 125 Q200 -40 360 125 L330 128 Q200 30 70 128 Z" fill="#E7BFA2" stroke="#C99A7C" strokeWidth={1.5} onClick={tap('paupiere')} />
      <path className="part" d={almond} fill="#fff" stroke="#B88B70" strokeWidth={2} onClick={tap('blanc')} />
      <g clipPath="url(#eye-clip)">
        <circle className={'part' + hl('iris')} cx={200} cy={124} r={50} fill="url(#iris-g)" onClick={tap('iris')} />
        <circle className={'part' + hl('pupille')} cx={200} cy={124} r={20} fill="#111" onClick={tap('pupille')} />
        <circle cx={213} cy={111} r={6} fill="#fff" pointerEvents="none" />
      </g>
      <path d="M70 128 Q200 215 330 128" fill="none" stroke="#B88B70" strokeWidth={3} />
      <g className={'lashes' + hl('cils')} stroke="#2B1D16" strokeWidth={3.2} fill="none" strokeLinecap="round" pointerEvents="none">
        {lashes.map((d, i) => <path key={i} d={d} />)}
      </g>
      <path className="hit" d="M70 128 Q200 30 330 128" fill="none" stroke="transparent" strokeWidth={18} onClick={tap('cils')} />
      {arrow && <Arrow from={EYE_LABEL[arrow]} to={EYE_POINT[arrow]} />}
    </svg>
  )
}

function spiral(cx: number, cy: number, r0: number, turns: number) {
  const pts: string[] = []
  const n = 80
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * turns * Math.PI * 2, r = r0 * (1 - i / n * 0.85)
    pts.push(`${i ? 'L' : 'M'}${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`)
  }
  return pts.join(' ')
}

/** L'oreille en coupe : pavillon, lobe, conduit auditif, tympan, osselets, cochlée. */
export function EarSvg({ onTap, lit, arrow, wrong }: { onTap?: (p: BodyPart | 'tete') => void; lit?: BodyPart; arrow?: OreillePart; wrong?: string }) {
  const tap = (p: BodyPart | 'tete') => () => onTap?.(p)
  const hl = (p: BodyPart) => (lit === p ? ' lit' : '') + (wrong === p ? ' miss' : '')
  return (
    <svg className="body-svg" viewBox="0 0 460 300" role="img" aria-label="Une oreille en coupe">
      <path className="part" d="M118 30 L460 30 L460 290 L118 290 C128 240 128 200 122 150 Z" fill="#EBD5C3" onClick={tap('tete')} />
      <path d="M232 70 C300 40 420 60 440 120 C455 170 430 240 380 250 C320 262 260 230 240 200 Z" fill="#DCCBBE" pointerEvents="none" />
      {/* pavillon et lobe */}
      <path className={'part' + hl('pavillon')} d="M122 34 C70 18 24 62 26 120 C28 165 52 190 72 212 L122 212 C114 190 112 170 116 150 C112 120 126 70 122 34 Z" fill="#F0C9AE" stroke="#B9876A" strokeWidth={2} onClick={tap('pavillon')} />
      <path d="M110 48 C72 40 46 76 48 118 C50 150 64 170 82 190" fill="none" stroke="#B9876A" strokeWidth={3} strokeLinecap="round" pointerEvents="none" />
      <path className={'part' + hl('lobe')} d="M72 212 C64 246 86 274 110 266 C126 260 126 236 122 212 Z" fill="#F4B7A2" stroke="#B9876A" strokeWidth={2} onClick={tap('lobe')} />
      {/* conduit auditif */}
      <path className={'part' + hl('conduit')} d="M116 140 C160 134 210 136 252 134 L258 180 C210 178 160 176 116 172 Z" fill="#C9A189" stroke="#9C7560" strokeWidth={2} onClick={tap('conduit')} />
      {/* tympan */}
      <path className={'part tympan' + hl('tympan')} d="M250 130 C258 146 260 164 258 182" fill="none" stroke="#7A3E2C" strokeWidth={6} strokeLinecap="round" pointerEvents="none" />
      <path className="hit" d="M250 130 C258 146 260 164 258 182" fill="none" stroke="transparent" strokeWidth={22} onClick={tap('tympan')} />
      {/* osselets : marteau, enclume, étrier */}
      <g fill="#FBF6EE" stroke="#8A7B66" strokeWidth={2}>
        <g className={'part' + hl('osselets') + hl('marteau')} onClick={tap('marteau')}>
          <path d="M262 120 C268 110 280 112 280 122 C280 130 272 132 270 140 L264 156 L259 154 L264 138 C258 134 258 126 262 120 Z" />
          <circle cx={268} cy={132} r={14} fill="transparent" stroke="none" />
        </g>
        <g className={'part' + hl('osselets') + hl('enclume')} onClick={tap('enclume')}>
          <path d="M282 118 C292 110 304 116 302 128 C300 136 296 140 298 152 L292 152 C290 142 284 136 282 128 Z" />
          <circle cx={292} cy={128} r={13} fill="transparent" stroke="none" />
        </g>
        <g className={'part' + hl('osselets') + hl('etrier')} onClick={tap('etrier')}>
          <path fillRule="evenodd" d="M300 152 L326 139 L331 169 L300 158 Z M309 153 L322 147 L325 161 Z" />
          <circle cx={316} cy={154} r={18} fill="transparent" stroke="none" />
        </g>
      </g>
      {/* cochlée et canaux */}
      <path d="M326 140 C320 104 352 92 362 116 C368 132 352 140 342 136" fill="none" stroke="#B59C88" strokeWidth={7} strokeLinecap="round" pointerEvents="none" />
      <g className={'part' + hl('cochlee')} onClick={tap('cochlee')}>
        <circle cx={362} cy={178} r={38} fill="#F7EFE6" stroke="#B59C88" strokeWidth={3} />
        <path d={spiral(362, 178, 32, 2.6)} fill="none" stroke="#9C8572" strokeWidth={5} strokeLinecap="round" />
      </g>
      <path d="M392 160 C412 150 428 130 450 112 M396 172 C420 168 436 160 456 150" fill="none" stroke="#E3B23C" strokeWidth={5} strokeLinecap="round" pointerEvents="none" />
      {arrow && <Arrow from={EAR_LABEL[arrow]} to={EAR_POINT[arrow]} />}
    </svg>
  )
}

const OTHER_NAME: Record<string, string> = { blanc: 'le blanc de l’œil', tete: 'l’intérieur de la tête', fond: 'la peau du visage' }

/** Le nez vu de face : les narines, le bout du nez, la bouche, les joues. */
export function NoseSvg({ onTap, lit, arrow, wrong }: { onTap?: (p: BodyPart | 'fond') => void; lit?: BodyPart; arrow?: NezPart; wrong?: string }) {
  const tap = (p: BodyPart | 'fond') => () => onTap?.(p)
  const hl = (p: BodyPart) => (lit === p ? ' lit' : '') + (wrong === p ? ' miss' : '')
  const hairs = (cx: number) => [-6, -2, 2, 6].map(d => `M${cx + d} ${186} l${d * 0.3} -7`).join(' ')
  return (
    <svg className="body-svg" viewBox="0 0 400 260" role="img" aria-label="Un nez">
      <rect className="part" x="4" y="4" width="392" height="252" rx="26" fill="#F3D9C4" onClick={tap('fond')} />
      <path d="M110 34 Q140 18 170 34 Q140 46 110 34 Z M230 34 Q260 18 290 34 Q260 46 230 34 Z" fill="#fff" stroke="#B88B70" strokeWidth={2} pointerEvents="none" />
      <circle cx={140} cy={33} r={7} fill="#5B7A3A" pointerEvents="none" /><circle cx={260} cy={33} r={7} fill="#5B7A3A" pointerEvents="none" />
      <ellipse className={'part' + hl('joue')} cx={80} cy={172} rx={42} ry={30} fill="#F2B9A6" opacity={0.8} onClick={tap('joue')} />
      <ellipse className={'part' + hl('joue')} cx={320} cy={172} rx={42} ry={30} fill="#F2B9A6" opacity={0.8} onClick={tap('joue')} />
      <path className={'part' + hl('boutNez')} d="M184 40 C182 90 168 130 146 160 C132 180 140 204 166 204 L234 204 C260 204 268 180 254 160 C232 130 218 90 216 40 Z" fill="#EBC1A3" stroke="#B9876A" strokeWidth={2.5} onClick={tap('boutNez')} />
      <g className={'part' + hl('narines')} onClick={tap('narines')}>
        <ellipse cx={176} cy={184} rx={15} ry={9} fill="#4A2A1E" transform="rotate(-14 176 184)" />
        <ellipse cx={224} cy={184} rx={15} ry={9} fill="#4A2A1E" transform="rotate(14 224 184)" />
        <path d={hairs(176) + ' ' + hairs(224)} stroke="#C9A189" strokeWidth={1.4} />
        <circle cx={176} cy={184} r={18} fill="transparent" /><circle cx={224} cy={184} r={18} fill="transparent" />
      </g>
      <path className={'part' + hl('bouche')} d="M150 232 Q200 262 250 232 Q200 246 150 232 Z" fill="#D6736A" stroke="#B5524A" strokeWidth={2} onClick={tap('bouche')} />
      {arrow && <Arrow from={NEZ_LABEL[arrow]} to={NEZ_POINT[arrow]} />}
    </svg>
  )
}

/** Un visage : pour situer les yeux, le nez et les oreilles. */
export function FaceSvg({ onTap, lit, wrong }: { onTap?: (p: VisagePart) => void; lit?: VisagePart; wrong?: string }) {
  const tap = (p: VisagePart) => () => onTap?.(p)
  const hl = (p: VisagePart) => (lit === p ? ' lit' : '') + (wrong === p ? ' miss' : '')
  const eye = (cx: number) => (
    <g key={cx}>
      <path d={`M${cx - 30} 150 Q${cx} 126 ${cx + 30} 150 Q${cx} 170 ${cx - 30} 150 Z`} fill="#fff" stroke="#8A5A40" strokeWidth={2.5} />
      <circle cx={cx} cy={150} r={11} fill="#5B7A3A" /><circle cx={cx} cy={150} r={5} fill="#111" />
      <path d={`M${cx - 30} 150 Q${cx} 126 ${cx + 30} 150`} fill="none" stroke="#2B1D16" strokeWidth={3} />
      <circle cx={cx} cy={150} r={32} fill="transparent" />
    </g>
  )
  return (
    <svg className="body-svg face" viewBox="0 0 400 320" role="img" aria-label="Un visage">
      <g className={'part' + hl('oreilles')} onClick={tap('oreilles')}>
        <ellipse cx={84} cy={178} rx={22} ry={36} fill="#EBC1A3" stroke="#B9876A" strokeWidth={2.5} />
        <ellipse cx={316} cy={178} rx={22} ry={36} fill="#EBC1A3" stroke="#B9876A" strokeWidth={2.5} />
        <path d="M86 160 Q74 178 88 196 M314 160 Q326 178 312 196" fill="none" stroke="#B9876A" strokeWidth={2.5} />
      </g>
      <ellipse className={'part' + hl('peau')} cx={200} cy={180} rx={112} ry={130} fill="#F3D9C4" stroke="#C99A7C" strokeWidth={2.5} onClick={tap('peau')} />
      <path className={'part' + hl('cheveux')} d="M88 150 C80 60 140 22 200 22 C268 22 324 64 312 150 C300 110 270 80 200 84 C140 80 104 104 88 150 Z" fill="#6B4A2F" onClick={tap('cheveux')} />
      <path d="M128 122 Q155 110 182 120 M218 120 Q245 110 272 122" fill="none" stroke="#6B4A2F" strokeWidth={6} strokeLinecap="round" pointerEvents="none" />
      <g className={'part' + hl('yeux')} onClick={tap('yeux')}>{eye(155)}{eye(245)}</g>
      <g className={'part' + hl('nez')} onClick={tap('nez')}>
        <path d="M200 160 C198 186 186 200 182 212 C180 222 190 226 200 224 C210 226 220 222 218 212 C214 200 202 186 200 160 Z" fill="#EBC1A3" stroke="#B9876A" strokeWidth={2.5} />
        <ellipse cx={192} cy={218} rx={4} ry={2.5} fill="#4A2A1E" /><ellipse cx={208} cy={218} rx={4} ry={2.5} fill="#4A2A1E" />
        <ellipse cx={200} cy={200} rx={24} ry={34} fill="transparent" />
      </g>
      <g className={'part' + hl('bouche')} onClick={tap('bouche')}>
        <path d="M168 256 Q200 282 232 256 Q200 266 168 256 Z" fill="#D6736A" stroke="#B5524A" strokeWidth={2} />
        <ellipse cx={200} cy={262} rx={38} ry={16} fill="transparent" />
      </g>
    </svg>
  )
}

function Visage({ q, done, finish }: Sub & { q: Q<'visage'> }) {
  const [wrong, setWrong] = useState<string>()
  const [msg, setMsg] = useState<string>()
  const good = PART_NAME[q.target]
  const onTap = (p: VisagePart) => {
    if (done) return
    const name = PART_NAME[p]
    if (!finish(name, good, p === q.target)) { setWrong(p); setMsg(`Ça, c’est ${name}.`); setTimeout(() => setWrong(undefined), 900) }
  }
  return (
    <div className="sens-q">
      <div className="body-wrap face-wrap"><FaceSvg onTap={onTap} lit={done ? q.target : undefined} wrong={wrong} /></div>
      {msg && !done && <p className="sens-tip">{msg}</p>}
    </div>
  )
}

function Parts({ q, done, finish }: Sub & { q: Q<'oeil' | 'oreille' | 'nez'> }) {
  const [wrong, setWrong] = useState<string>()
  const [msg, setMsg] = useState<string>()
  const [text, setText] = useState('')
  const [tries, setTries] = useState(0)
  const good = PART_NAME[q.target]
  const Svg = q.part === 'oeil' ? EyeSvg : q.part === 'nez' ? NoseSvg : EarSvg
  const onTap = (p: string) => {
    if (done || q.mode !== 'toucher') return
    const bone = p === 'marteau' || p === 'enclume' || p === 'etrier'
    const ok = p === q.target || (q.target === 'osselets' && bone)
    // Sur l'oreille du test, un osselet touché s'appelle « les osselets » (sauf quand on cherche l'étrier).
    const shown = bone && q.target !== 'etrier' && q.target !== 'osselets' && q.part === 'oreille' && !q.ask ? 'osselets' : p
    const name = PART_NAME[shown as BodyPart] ?? OTHER_NAME[p]
    if (!finish(name, good, ok)) { setWrong(p); setMsg(`Ça, c’est ${name}.`); setTimeout(() => setWrong(undefined), 900) }
  }
  const word = PART_WORD[q.target] ?? good
  const check = () => {
    if (!text.trim() || done) return
    const ok = sameWord(text, word)
    if (!finish(text.trim(), word, ok)) { setTries(t => t + 1); setText('') }
  }
  let below: ReactNode = null
  if (q.mode === 'toucher') below = msg && !done ? <p className="sens-tip">{msg}</p> : null
  else if (q.mode === 'nommer') below = <Choices options={q.options!.map(cap)} good={cap(good)} done={done} onPick={o => finish(o, cap(good), o === cap(good))} />
  else below = (
    <>
      <div className={'sens-write' + (done ? ' ok' : '')}>
        <span className="art">{good.startsWith("l'") ? "l'" : good.split(' ')[0]}</span>
        <span className="typed">{done ? word : text || ' '}</span>
      </div>
      {tries > 0 && !done && <p className="sens-tip">{tries === 1 ? `Ça commence par « ${word.slice(0, 2)}… ».` : `Recopie : ${word}`}</p>}
      {!done && <Keyboard onKey={k => setText(t => (t + k).slice(0, 24))} onBack={() => setText(t => t.slice(0, -1))} onOk={check} okDisabled={!text.trim()} />}
    </>
  )
  return (
    <div className="sens-q">
      <div className={'body-wrap' + (q.mode === 'ecrire' ? ' small' : '')}>
        <Svg onTap={onTap} lit={done ? q.target : undefined} wrong={wrong} arrow={q.mode === 'toucher' ? undefined : (q.target as never)} />
      </div>
      {below}
    </div>
  )
}

// ---------- Les illusions d'optique ----------

function MullerMini() {
  return (
    <svg viewBox="0 0 120 70" width="120" height="70" aria-hidden="true">
      <g stroke="#24303F" strokeWidth={3} fill="none" strokeLinecap="round">
        <path d="M30 20 L90 20 M30 20 L20 10 M30 20 L20 30 M90 20 L100 10 M90 20 L100 30" />
        <path d="M30 52 L90 52 M30 52 L40 42 M30 52 L40 62 M90 52 L80 42 M90 52 L80 62" />
      </g>
    </svg>
  )
}

function IllusionFigure({ q, reveal }: { q: Q<'illusion'>; reveal: boolean }) {
  const k = 1 + Math.abs(q.diff) / 2
  const la = q.diff > 0 ? k : q.diff < 0 ? 1 / k : 1
  const lb = q.diff < 0 ? k : q.diff > 0 ? 1 / k : 1
  if (q.fig === 'ebbinghaus') {
    const ra = 26 * la, rb = 26 * lb
    const ring = (cx: number, n: number, R: number, r: number) => Array.from({ length: n }, (_, i) => {
      const t = (i * 2 * Math.PI) / n
      return <circle key={i} cx={cx + R * Math.cos(t)} cy={120 + R * Math.sin(t)} r={r} fill="#9AA6B2" />
    })
    return (
      <svg className="illusion" viewBox="0 0 400 240" role="img" aria-label="Deux ronds orange">
        <g opacity={reveal ? 0.12 : 1}>{ring(105, 6, 78, 32)}{ring(295, 8, 44, 10)}</g>
        <circle cx={105} cy={120} r={ra} fill="#F08A3C" />
        <circle cx={295} cy={120} r={rb} fill="#F08A3C" />
        {reveal && <><line x1={105} y1={120 - ra} x2={295} y2={120 - ra} stroke="#D6453A" strokeDasharray="6 5" strokeWidth={2} /><line x1={105} y1={120 + ra} x2={295} y2={120 + ra} stroke="#D6453A" strokeDasharray="6 5" strokeWidth={2} /></>}
      </svg>
    )
  }
  if (q.fig === 'ponzo') {
    const L = 120, xa = 200 - (L * la) / 2, xb = 200 - (L * lb) / 2
    return (
      <svg className="illusion" viewBox="0 0 400 240" role="img" aria-label="Deux barres sur des rails">
        <g stroke="#9AA6B2" strokeWidth={5} opacity={reveal ? 0.15 : 1}>
          <line x1={175} y1={10} x2={40} y2={235} /><line x1={225} y1={10} x2={360} y2={235} />
          {[40, 80, 125, 175, 225].map((y, i) => <line key={i} x1={175 - (y - 10) * 0.6 - 4} y1={y} x2={225 + (y - 10) * 0.6 + 4} y2={y} strokeWidth={3} />)}
        </g>
        <rect x={xa} y={52} width={L * la} height={14} rx={3} fill="#D6453A" />
        <rect x={xb} y={186} width={L * lb} height={14} rx={3} fill="#D6453A" />
        {reveal && <><line x1={xa} y1={40} x2={xa} y2={212} stroke="#24303F" strokeDasharray="6 5" strokeWidth={2} /><line x1={xa + L * la} y1={40} x2={xa + L * la} y2={212} stroke="#24303F" strokeDasharray="6 5" strokeWidth={2} /></>}
      </svg>
    )
  }
  // Müller-Lyer : en haut les flèches ouvertes (ont l'air plus longues), en bas fermées
  const L = 210, ya = 70, yb = 170
  const xa = 200 - (L * la) / 2, xb = 200 - (L * lb) / 2
  const fins = (x1: number, x2: number, y: number, out: boolean) => {
    const d = out ? -1 : 1, f = 26
    return `M${x1} ${y} L${x2} ${y} M${x1} ${y} l${d * f} ${-f} M${x1} ${y} l${d * f} ${f} M${x2} ${y} l${-d * f} ${-f} M${x2} ${y} l${-d * f} ${f}`
  }
  return (
    <svg className="illusion" viewBox="0 0 400 240" role="img" aria-label="Deux lignes avec des flèches">
      <path d={fins(xa, xa + L * la, ya, true)} stroke="#24303F" strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={fins(xb, xb + L * lb, yb, false)} stroke="#24303F" strokeWidth={5} fill="none" strokeLinecap="round" />
      {reveal && <><line x1={xa} y1={40} x2={xa} y2={200} stroke="#D6453A" strokeDasharray="6 5" strokeWidth={2.5} /><line x1={xa + L * la} y1={40} x2={xa + L * la} y2={200} stroke="#D6453A" strokeDasharray="6 5" strokeWidth={2.5} /></>}
    </svg>
  )
}

function Illusion({ q, done, finish }: Sub & { q: Q<'illusion'> }) {
  const lr = q.fig === 'ebbinghaus'
  const opts: { k: 'a' | 'b' | 'pareil'; label: string }[] = [
    { k: 'a', label: lr ? 'Celui de gauche' : q.fig === 'ponzo' ? 'Celle du haut' : 'Celle du haut' },
    { k: 'b', label: lr ? 'Celui de droite' : 'Celle du bas' },
    { k: 'pareil', label: lr ? 'Ils sont pareils' : 'Elles sont pareilles' },
  ]
  const good = opts.find(o => o.k === q.answer)!.label
  const [tried, setTried] = useState(false)
  return (
    <div className="sens-q">
      <div className="illusion-wrap"><IllusionFigure q={q} reveal={done || tried} /></div>
      <Choices options={opts.map(o => o.label)} good={good} done={done} onPick={o => { const ok = o === good; if (!ok) setTried(true); return finish(o, good, ok) }} />
    </div>
  )
}

// ---------- Les sons ----------

function Sons({ q, done, finish }: Sub & { q: Q<'sons'> }) {
  const [playing, setPlaying] = useState<number | null>(null)
  const play = (i: number) => {
    const t = q.tones[i]
    playTone(t.freq, t.gain, t.dur)
    setPlaying(i)
    setTimeout(() => setPlaying(p => (p === i ? null : p)), t.dur * 1000 + 100)
  }
  const good = q.answer === 0 ? 'Le son 1' : 'Le son 2'
  return (
    <div className="sens-q">
      <div className="sons-play">
        {[0, 1].map(i => (
          <button key={i} className={'son-btn' + (playing === i ? ' on' : '')} onClick={() => play(i)}>
            <span className="ico">🔊</span><span>Son {i + 1}</span>
          </button>
        ))}
      </div>
      <p className="sens-question">Quel son est <strong>{SON_WORD[q.prop]}</strong> ?</p>
      <Choices options={['Le son 1', 'Le son 2']} good={good} done={done} onPick={o => finish(o, good, o === good)} />
    </div>
  )
}
