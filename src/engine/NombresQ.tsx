import { useEffect, useState } from 'react'
import type { QProps } from './EntoureQ'
import { nombresExpected, symbolOf, type NombresQuestion } from './nombres'
import { words } from './words'
import { say } from './audio'
import { Blocks, Keypad } from './Keypad'

/** Les nombres : lire, écrire, écouter, dizaines et unités, comparer. */
export function NombresQ({ q, onAttempt, onSolved }: QProps<NombresQuestion>) {
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const t = setTimeout(onSolved, 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done])
  const finish = (given: string, ok: boolean) => {
    onAttempt(given, nombresExpected(q), ok)
    if (ok) setDone(true)
    return ok
  }

  if (q.part === 'ecrire') return <Ecrire q={q} done={done} finish={finish} />
  if (q.variant === 'symbole') return <Symbole q={q} done={done} finish={finish} />
  if (q.variant === 'ranger') return <Ranger q={q} done={done} finish={finish} />
  if (q.variant === 'decompose') return <Decompose q={q} done={done} finish={finish} />
  return <Saisie q={q} done={done} finish={finish} />
}

interface Sub { q: NombresQuestion; done: boolean; finish: (given: string, ok: boolean) => boolean }

/** Une seule case à remplir : lire, oral, « combien de dizaines », composer. */
function Saisie({ q, done, finish }: Sub) {
  const [entry, setEntry] = useState('')
  const [shake, setShake] = useState(false)
  const [help, setHelp] = useState(false)
  const answer = q.variant === 'combien' ? Math.floor(q.n / 10) : q.n
  const press = (k: string) => {
    if (done) return
    if (k === 'del') return setEntry(e => e.slice(0, -1))
    if (k === 'ok') {
      if (!entry) return
      if (!finish(entry, Number(entry) === answer)) { setShake(true); setHelp(true); setTimeout(() => { setShake(false); setEntry('') }, 450) }
      return
    }
    setEntry(e => (e.length >= 3 ? e : e === '0' ? k : e + k))
  }
  const box = <span className={'cbox blank' + (done ? ' ok' : '') + (shake ? ' shake' : '')}>{done ? answer : entry || '?'}</span>
  return (
    <div className="calc-q nombres-q">
      {q.part === 'lire' && <div className="nb-word">{words(q.n)}</div>}
      {q.part === 'oral' && (
        <button className="btn ghost listen" onClick={() => say(words(q.n))}>🔊 Réécouter le nombre</button>
      )}
      {q.variant === 'combien' && <div className="nb-line">Dans <b>{q.n}</b>, il y a {box} dizaine{answer > 1 ? 's' : ''}.</div>}
      {q.variant === 'compose' && (
        <>
          <Blocks d={q.d!} u={q.u!} />
          <div className="nb-line"><b>{q.d}</b> dizaine{q.d! > 1 ? 's' : ''} et <b>{q.u}</b> unité{q.u! > 1 ? 's' : ''} = {box}</div>
        </>
      )}
      {(q.part === 'lire' || q.part === 'oral') && box}
      {help && (
        <div className="calc-help"><p>
          {q.part === 'oral' ? 'Réécoute bien : d’abord les dizaines (vingt, trente…), puis les unités.'
            : q.part === 'lire' ? 'Le premier mot dit les dizaines (quarante = 4 dizaines), le deuxième les unités.'
            : q.variant === 'combien' ? 'Le chiffre de gauche, c’est le chiffre des dizaines.'
            : (q.u ?? 0) > 9 ? `${q.u} unités, c’est 1 dizaine et ${q.u! - 10} unités : fais un paquet de 10 !`
            : 'Compte les barres de 10 en avançant de 10 en 10, puis ajoute les cubes.'}
        </p></div>
      )}
      <Keypad onPress={press} disabled={done} canOk={!!entry} />
    </div>
  )
}

/** « Comment s'écrit 74 ? » : choisir parmi des nombres en lettres. */
function Ecrire({ q, done, finish }: Sub) {
  const [wrong, setWrong] = useState<string[]>([])
  const good = words(q.n)
  return (
    <div className="nombres-q">
      <div className="nb-big">{q.n}</div>
      <div className="answers nb-words">
        {q.options!.map(o => (
          <button key={o} className={'answer' + (wrong.includes(o) ? ' wrong' : '') + (done && o === good ? ' right' : '')}
            disabled={done || wrong.includes(o)} onClick={() => { if (!finish(o, o === good)) setWrong(w => [...w, o]) }}>
            <span className="n small">{o}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** « 47 ☐ 52 » : <, = ou >. */
function Symbole({ q, done, finish }: Sub) {
  const [wrong, setWrong] = useState<string[]>([])
  const good = symbolOf(q.n, q.m!)
  const side = (v: number, s: 'a' | 'b') => (q.wordSide === s ? <span className="cbox word">{words(v)}</span> : <span className="cbox">{v}</span>)
  return (
    <div className="calc-q nombres-q">
      <div className="calc-eq">
        {side(q.n, 'a')}
        <span className={'cbox blank sym' + (done ? ' ok' : '')}>{done ? good : '?'}</span>
        {side(q.m!, 'b')}
      </div>
      <div className="answers sym-answers">
        {(['<', '=', '>'] as const).map(s => (
          <button key={s} className={'answer' + (wrong.includes(s) ? ' wrong' : '') + (done && s === good ? ' right' : '')}
            disabled={done || wrong.includes(s)} onClick={() => { if (!finish(s, s === good)) setWrong(w => [...w, s]) }}>
            <span className="n">{s}</span>
            <span className="w">{s === '<' ? 'plus petit que' : s === '>' ? 'plus grand que' : 'égal à'}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

/** Ranger 4 nombres du plus petit au plus grand. */
function Ranger({ q, done, finish }: Sub) {
  const [picked, setPicked] = useState<number[]>([])
  const [shake, setShake] = useState(false)
  const list = q.list!
  const tap = (i: number) => {
    if (done || picked.includes(i)) return
    const p = [...picked, i]
    setPicked(p)
    if (p.length === list.length) {
      const vals = p.map(k => list[k])
      const ok = vals.every((v, k) => k === 0 || vals[k - 1] <= v)
      if (!finish(vals.join(' < '), ok)) { setShake(true); setTimeout(() => { setShake(false); setPicked([]) }, 700) }
    }
  }
  return (
    <div className="nombres-q">
      <div className="nb-slots">
        {list.map((_, k) => (
          <span key={k} className={'box' + (picked[k] === undefined ? ' blank' : '') + (done ? ' ok' : '') + (shake ? ' shake' : '')}>{picked[k] !== undefined ? list[picked[k]] : ''}</span>
        )).flatMap((el, k) => (k ? [<span key={'s' + k} className="lt">&lt;</span>, el] : [el]))}
      </div>
      <div className="answers nb-pick">
        {list.map((v, i) => (
          <button key={i} className="answer" disabled={done || picked.includes(i)} onClick={() => tap(i)}><span className="n">{v}</span></button>
        ))}
      </div>
      {picked.length > 0 && !done && <div className="row center"><button className="btn ghost small" onClick={() => setPicked([])}>Recommencer</button></div>}
    </div>
  )
}

/** « 47 = __ dizaines et __ unités » : deux cases. */
function Decompose({ q, done, finish }: Sub) {
  const [vals, setVals] = useState(['', ''])
  const [cur, setCur] = useState(0)
  const [shake, setShake] = useState(false)
  const [help, setHelp] = useState(false)
  const want = [Math.floor(q.n / 10), q.n % 10]
  const press = (k: string) => {
    if (done) return
    if (k === 'del') return setVals(v => v.map((x, i) => (i === cur ? x.slice(0, -1) : x)))
    if (k === 'ok') {
      if (cur === 0 && vals[0] && !vals[1]) return setCur(1)
      if (!vals[0] || !vals[1]) return
      const ok = Number(vals[0]) === want[0] && Number(vals[1]) === want[1]
      if (!finish(`${vals[0]} d ${vals[1]} u`, ok)) { setShake(true); setHelp(true); setTimeout(() => { setShake(false); setVals(['', '']); setCur(0) }, 450) }
      return
    }
    setVals(v => v.map((x, i) => (i === cur ? (x.length >= 2 ? x : x === '0' ? k : x + k) : x)))
    if (cur === 0) setCur(1)
  }
  const box = (i: number) => (
    <button className={'cbox blank' + (cur === i && !done ? ' current' : '') + (done ? ' ok' : '') + (shake ? ' shake' : '')} onClick={() => setCur(i)}>
      {done ? want[i] : vals[i] || '?'}
    </button>
  )
  return (
    <div className="calc-q nombres-q">
      <div className="nb-line"><b className="nb-n">{q.n}</b> = {box(0)} dizaine{want[0] > 1 ? 's' : ''} et {box(1)} unité{want[1] > 1 ? 's' : ''}</div>
      {help && <><Blocks d={want[0]} u={want[1]} /><div className="calc-help"><p>Compte les barres de 10, puis les cubes seuls.</p></div></>}
      <Keypad onPress={press} disabled={done} canOk={!!vals[cur]} />
    </div>
  )
}
