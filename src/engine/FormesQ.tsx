import { useEffect, useState } from 'react'
import type { QProps } from './EntoureQ'
import { CRITERIA, QUAD_NAME, formesTargets, type Forme, type FormesQuestion } from './formes'

const FILL = '#4A8FC7'

/** Une forme, avec en option ses bords en couleur et ses angles droits marqués. */
export function FormeSvg({ f, edges, rights, ring, cross }: { f: Forme; edges?: boolean; rights?: boolean; ring?: boolean; cross?: boolean }) {
  return (
    <svg className="forme" viewBox="-6 -6 112 112" role="img" aria-label="forme">
      <path d={f.d} fill={FILL} stroke={edges ? 'none' : '#3B78AB'} strokeWidth={1} strokeLinejoin="round" />
      {edges && f.edges.map((e, i) => <path key={i} d={e.d} fill="none" stroke={e.curved ? '#E07A2E' : '#173E63'} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />)}
      {rights && f.rights.map((d, i) => <path key={i} d={d} fill="none" stroke="#F6C945" strokeWidth={2.6} />)}
      {rights && f.ticks.map((d, i) => <path key={'t' + i} d={d} fill="none" stroke="#fff" strokeWidth={2} />)}
      {ring && <ellipse cx={50} cy={50} rx={54} ry={54} fill="none" stroke="#D6453A" strokeWidth={3} />}
      {cross && <path d="M30 30 L70 70 M70 30 L30 70" stroke="#C4453B" strokeWidth={5} strokeLinecap="round" opacity={0.8} />}
    </svg>
  )
}

export function EdgeLegend() {
  return <div className="edge-legend"><span><i className="droit" /> bord droit</span><span><i className="courbe" /> bord courbe</span></div>
}

export function FormesQ({ q, onAttempt, onSolved }: QProps<FormesQuestion>) {
  const [done, setDone] = useState(false)
  const [help, setHelp] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(onSolved, 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  const sub = { q, done, help, setHelp, setDone, onAttempt }
  if (q.variant === 'classer') return <Classer {...sub} />
  if (q.variant === 'compter') return <Compter {...sub} />
  if (q.variant === 'intrus') return <Intrus {...sub} />
  return <Toucher {...sub} />
}

interface Sub {
  q: FormesQuestion; done: boolean; help: boolean
  setHelp: (b: boolean) => void; setDone: (b: boolean) => void
  onAttempt: QProps<FormesQuestion>['onAttempt']
}

function Classer({ q, done, help, setHelp, setDone, onAttempt }: Sub) {
  const f = q.shapes[0]
  const [wrong, setWrong] = useState<string[]>([])
  return (
    <div className="formes-q">
      <div className="forme-solo"><FormeSvg f={f} rights={help || done} /></div>
      <div className="answers">
        {(['carre', 'rectangle', 'autre'] as const).map(k => (
          <button key={k} className={'answer' + (wrong.includes(k) ? ' wrong' : '') + (done && k === f.quad ? ' right' : '')} disabled={done || wrong.includes(k)}
            onClick={() => { const ok = k === f.quad; onAttempt(k, f.quad, ok); if (ok) setDone(true); else { setWrong(w => [...w, k]); setHelp(true) } }}>
            <span className="n small">{QUAD_NAME[k].charAt(0).toUpperCase() + QUAD_NAME[k].slice(1)}</span>
          </button>
        ))}
      </div>
      {help && !done && <p className="forme-tip">Les petits carrés jaunes montrent les angles droits.</p>}
    </div>
  )
}

function Compter({ q, done, help, setHelp, setDone, onAttempt }: Sub) {
  const f = q.shapes[0]
  const want = q.count === 'droits' ? f.straight : f.curved
  const [wrong, setWrong] = useState<number[]>([])
  return (
    <div className="formes-q">
      <div className="forme-solo"><FormeSvg f={f} edges={help || done} /></div>
      {(help || done) && <EdgeLegend />}
      <div className="answers count-answers">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => (
          <button key={n} className={'answer' + (wrong.includes(n) ? ' wrong' : '') + (done && n === want ? ' right' : '')} disabled={done || wrong.includes(n)}
            onClick={() => { const ok = n === want; onAttempt(String(n), String(want), ok); if (ok) setDone(true); else { setWrong(w => [...w, n]); setHelp(true) } }}>
            <span className="n">{n}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Toucher toutes les bonnes formes (les carrés, ou selon les bords), puis vérifier. */
function Toucher({ q, done, help, setHelp, setDone, onAttempt }: Sub) {
  const targets = formesTargets(q)
  const [sel, setSel] = useState<number[]>([])
  const [bad, setBad] = useState<number[]>([])
  const toggle = (i: number) => { if (done) return; setBad([]); setSel(s => (s.includes(i) ? s.filter(x => x !== i) : [...s, i])) }
  const check = () => {
    const ok = sel.length === targets.length && targets.every(t => sel.includes(t))
    onAttempt(sel.sort().join(','), targets.join(','), ok)
    if (ok) return setDone(true)
    setHelp(true)
    const wrongSel = sel.filter(i => !targets.includes(i))
    setBad(wrongSel)
    setSel(s => s.filter(i => targets.includes(i)))
  }
  const edges = q.variant === 'trier'
  return (
    <div className="formes-q">
      <div className="forme-grid">
        {q.shapes.map((f, i) => (
          <button key={i} className={'forme-card' + (sel.includes(i) ? ' on' : '') + (bad.includes(i) ? ' bad' : '') + (done && targets.includes(i) ? ' right' : '')} onClick={() => toggle(i)} aria-pressed={sel.includes(i)}>
            <FormeSvg f={f} edges={edges && (help || done)} rights={!edges && (help || done)} />
          </button>
        ))}
      </div>
      {edges && (help || done) && <EdgeLegend />}
      {!done && (
        <div className="row center">
          <button className="btn" onClick={check} disabled={!sel.length}>C’est bon !</button>
        </div>
      )}
      {help && !done && <p className="forme-tip">{edges ? 'Regarde les couleurs : bleu foncé = bord droit, orange = bord courbe.' : 'Un carré a 4 angles droits (en jaune) et 4 côtés pareils.'} {bad.length ? 'Les formes barrées ne vont pas.' : 'Il en manque encore.'}</p>}
    </div>
  )
}

/** Les intrus : toucher la forme qui ne va pas avec les autres, puis choisir le critère. */
function Intrus({ q, done, help, setHelp, setDone, onAttempt }: Sub) {
  const [found, setFound] = useState(false)
  const [bad, setBad] = useState<number[]>([])
  const [wrongCrit, setWrongCrit] = useState<string[]>([])
  const crit = q.crit!
  const showEdges = help && (crit === 'droits' || crit === 'courbe')
  const showRights = help && (crit === 'angle' || crit === 'sansAngle')
  const tap = (i: number) => {
    if (found || done) return
    const ok = i === q.intrus
    onAttempt(q.shapes[i].id, q.shapes[q.intrus!].id, ok)
    if (ok) setFound(true)
    else { setBad(b => [...b, i]); setHelp(true) }
  }
  return (
    <div className="formes-q">
      <div className="forme-grid five">
        {q.shapes.map((f, i) => (
          <button key={i} className={'forme-card' + (bad.includes(i) ? ' bad' : '')} onClick={() => tap(i)} disabled={found}>
            <FormeSvg f={f} edges={showEdges} rights={showRights} ring={found && i === q.intrus} />
          </button>
        ))}
      </div>
      {showEdges && <EdgeLegend />}
      {found && (
        <>
          <p className="cap-q">Quel est le critère ?</p>
          <div className="crit-answers">
            {q.options!.map(k => (
              <button key={k} className={'answer crit' + (wrongCrit.includes(k) ? ' wrong' : '') + (done && k === crit ? ' right' : '')} disabled={done || wrongCrit.includes(k)}
                onClick={() => { const ok = k === crit; onAttempt(CRITERIA[k].text, CRITERIA[crit].text, ok); if (ok) setDone(true); else { setWrongCrit(w => [...w, k]); setHelp(true) } }}>
                {CRITERIA[k].text}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
