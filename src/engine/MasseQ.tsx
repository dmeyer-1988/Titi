import { useEffect, useState } from 'react'
import type { QProps } from './EntoureQ'
import { billeName, masseAnswer, type Bille, type MasseQuestion, type Pesee } from './masse'

const R = [13, 17, 22]

function Ball({ b, x, y }: { b: Bille; x: number; y: number }) {
  const r = R[b.size]
  return (
    <g>
      <circle cx={x} cy={y - r} r={r} fill={b.color} stroke="rgba(0,0,0,.25)" strokeWidth={1.5} />
      <ellipse cx={x - r * 0.35} cy={y - r * 1.4} rx={r * 0.28} ry={r * 0.18} fill="#fff" opacity={0.5} />
    </g>
  )
}

/** Une balance à deux plateaux : elle penche du côté le plus lourd. */
export function Balance({ p, q }: { p: Pesee; q: MasseQuestion }) {
  const wl = q.weights[p.left], wr = q.weights[p.right]
  const ang = wl === wr ? 0 : wl > wr ? -11 : 11
  const cx = 120, cy = 42, half = 82
  const rad = (ang * Math.PI) / 180
  const L = { x: cx - half * Math.cos(rad), y: cy - half * Math.sin(rad) }
  const Rr = { x: cx + half * Math.cos(rad), y: cy + half * Math.sin(rad) }
  const plate = (e: { x: number; y: number }, b: Bille) => (
    <g>
      <line x1={e.x} y1={e.y} x2={e.x - 26} y2={e.y + 52} stroke="#8A96A3" strokeWidth={1.5} />
      <line x1={e.x} y1={e.y} x2={e.x + 26} y2={e.y + 52} stroke="#8A96A3" strokeWidth={1.5} />
      <path d={`M${e.x - 34} ${e.y + 52} Q${e.x} ${e.y + 64} ${e.x + 34} ${e.y + 52} Z`} fill="#C9D3DC" stroke="#8A96A3" strokeWidth={1.5} />
      <Ball b={b} x={e.x} y={e.y + 54} />
    </g>
  )
  return (
    <svg className="balance" viewBox="0 0 240 150" role="img" aria-label={`Balance : ${billeName(q.items[p.left])} à gauche, ${billeName(q.items[p.right])} à droite`}>
      <path d={`M${cx - 30} 145 L${cx + 30} 145 L${cx + 6} 138 L${cx + 4} ${cy} L${cx - 4} ${cy} L${cx - 6} 138 Z`} fill="#5E6B7A" />
      <line x1={L.x} y1={L.y} x2={Rr.x} y2={Rr.y} stroke="#24303F" strokeWidth={6} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={6} fill="#F6C945" stroke="#24303F" strokeWidth={2} />
      {plate(L, q.items[p.left])}
      {plate(Rr, q.items[p.right])}
    </svg>
  )
}

/** La balance : trouver la balle la plus lourde, la plus légère, ou comparer sans les peser ensemble. */
export function MasseQ({ q, onAttempt, onSolved }: QProps<MasseQuestion>) {
  const [wrong, setWrong] = useState<string[]>([])
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(onSolved, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  const answer = masseAnswer(q)
  const choose = (key: string, ok: boolean) => {
    if (done) return
    onAttempt(key, q.items[answer].name, ok)
    if (ok) setDone(true)
    else setWrong(w => [...w, key])
  }
  const opts: { key: string; ok: boolean; b?: Bille; label: string }[] = q.ask === 'comparer'
    ? [...q.pair!.map(i => ({ key: q.items[i].name, ok: i === answer, b: q.items[i], label: `La ${q.items[i].name} est plus lourde` })), { key: 'pareil', ok: false, label: 'Elles pèsent pareil' }]
    : q.items.map(b => ({ key: b.name, ok: b.id === answer, b, label: `La ${b.name}` }))
  return (
    <div className="masse-q">
      <div className={'balances n' + q.pesees.length}>
        {q.pesees.map((p, i) => <Balance key={i} p={p} q={q} />)}
      </div>
      <div className={'answers masse-answers' + (opts.length === 4 ? ' four' : '')}>
        {opts.map(o => (
          <button key={o.key} className={'answer' + (wrong.includes(o.key) ? ' wrong' : '') + (done && o.ok ? ' right' : '')}
            disabled={done || wrong.includes(o.key)} onClick={() => choose(o.key, o.ok)}>
            {o.b && <svg viewBox="0 0 40 40" width="34" height="34"><circle cx="20" cy="20" r="16" fill={o.b.color} /></svg>}
            <span className="n small">{o.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
