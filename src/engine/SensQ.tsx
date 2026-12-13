import { useEffect, useState, type ReactNode } from 'react'
import type { QProps } from './EntoureQ'
import { PART_NAME, PART_WORD, SON_WORD, sameWord, type BodyPart, type OeilPart, type OreillePart, type SensQuestion } from './sens'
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
    case 'oeil': case 'oreille': return <Parts q={q} {...p} />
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
const EAR_POINT: Record<OreillePart, Pt> = { pavillon: { x: 52, y: 110 }, lobe: { x: 98, y: 246 }, conduit: { x: 182, y: 156 }, tympan: { x: 255, y: 160 }, osselets: { x: 288, y: 140 }, cochlee: { x: 362, y: 178 } }
const EAR_LABEL: Record<OreillePart, Pt> = { pavillon: { x: 30, y: 28 }, lobe: { x: 40, y: 282 }, conduit: { x: 182, y: 272 }, tympan: { x: 236, y: 30 }, osselets: { x: 330, y: 30 }, cochlee: { x: 432, y: 276 } }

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
      <g className={'part osselets' + hl('osselets')} fill="#FBF6EE" stroke="#8A7B66" strokeWidth={2} onClick={tap('osselets')}>
        <path d="M262 120 C268 110 280 112 280 122 C280 130 272 132 270 140 L264 156 L259 154 L264 138 C258 134 258 126 262 120 Z" />
        <path d="M282 118 C292 110 304 116 302 128 C300 136 296 140 298 152 L292 152 C290 142 284 136 282 128 Z" />
        <path d="M300 152 L316 146 L320 160 L312 166 L304 162 Z" />
        <circle cx={288} cy={140} r={28} fill="transparent" stroke="none" />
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

const OTHER_NAME: Record<string, string> = { blanc: 'le blanc de l’œil', tete: 'l’intérieur de la tête' }

function Parts({ q, done, finish }: Sub & { q: Q<'oeil' | 'oreille'> }) {
  const [wrong, setWrong] = useState<string>()
  const [msg, setMsg] = useState<string>()
  const [text, setText] = useState('')
  const [tries, setTries] = useState(0)
  const good = PART_NAME[q.target]
  const Svg = q.part === 'oeil' ? EyeSvg : EarSvg
  const onTap = (p: string) => {
    if (done || q.mode !== 'toucher') return
    const ok = p === q.target
    const name = PART_NAME[p as BodyPart] ?? OTHER_NAME[p]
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
