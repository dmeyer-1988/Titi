import { useEffect, useState } from 'react'
import type { QProps } from './EntoureQ'
import { problemeHint, type ProblemeQuestion } from './probleme'
import { Keypad } from './Keypad'
import { say } from './audio'

/** Un petit problème : (choisir le calcul,) puis écrire la réponse. */
export function ProblemeQ({ q, onAttempt, onSolved }: QProps<ProblemeQuestion>) {
  const [step, setStep] = useState<'calcul' | 'reponse'>(q.choisir ? 'calcul' : 'reponse')
  const [wrongOp, setWrongOp] = useState<string[]>([])
  const [entry, setEntry] = useState('')
  const [shake, setShake] = useState(false)
  const [help, setHelp] = useState(false)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(onSolved, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])

  const ops = [{ op: '−', ok: true }, { op: '+', ok: false }]
  const pickOp = (o: { op: string; ok: boolean }) => {
    onAttempt(`${q.a} ${o.op} ${q.b}`, `${q.a} − ${q.b}`, o.ok)
    if (o.ok) setStep('reponse')
    else { setWrongOp(w => [...w, o.op]); setHelp(true) }
  }
  const press = (k: string) => {
    if (done) return
    if (k === 'del') return setEntry(e => e.slice(0, -1))
    if (k === 'ok') {
      if (!entry) return
      const ok = Number(entry) === q.answer
      onAttempt(entry, String(q.answer), ok)
      if (ok) setDone(true)
      else { setShake(true); setHelp(true); setTimeout(() => { setShake(false); setEntry('') }, 450) }
      return
    }
    setEntry(e => (e.length >= 3 ? e : e === '0' ? k : e + k))
  }

  return (
    <div className="calc-q probleme-q">
      <div className="story">
        <button className="icon-btn" onClick={() => say(`${q.text} ${q.ask}`)} aria-label="Écouter le problème">🔊</button>
        <p>{q.text} <b>{q.ask}</b></p>
      </div>
      {step === 'calcul' ? (
        <>
          <p className="cap-q">Quel calcul faut-il faire ?</p>
          <div className="answers op-answers">
            {ops.map(o => (
              <button key={o.op} className={'answer' + (wrongOp.includes(o.op) ? ' wrong' : '')} disabled={wrongOp.includes(o.op)} onClick={() => pickOp(o)}>
                <span className="n">{q.a} {o.op} {q.b}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="calc-eq">
            <span className="cbox">{q.a}</span><span className="cop">−</span><span className="cbox">{q.b}</span><span className="cop">=</span>
            <span className={'cbox blank' + (done ? ' ok' : '') + (shake ? ' shake' : '')}>{done ? q.answer : entry || '?'}</span>
          </div>
          <Keypad onPress={press} disabled={done} canOk={!!entry} />
        </>
      )}
      {help && !done && <div className="calc-help"><p>{problemeHint(q)}</p></div>}
    </div>
  )
}
