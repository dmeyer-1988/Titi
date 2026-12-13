import { useState } from 'react'
import type { Child, Exercise } from '../engine/types'
import { TYPES } from '../engine/registry'
import { addChild, deleteExercise, moveExercise, pendingCount, renameChild, setChildLevel, setExerciseActive, setPin } from '../lib/store'
import { supabase } from '../lib/supabase'
import { setPackPrice } from '../lib/albumStore'
import { TeamSettings } from './TeamSettings'
import { setMascotName } from '../lib/daily'
import { Editor } from './Editor'
import { Thumb } from './Home'
import { Stats } from './Stats'

interface Props {
  uid: string
  email?: string
  children: Child[]
  child: Child
  exercises: Exercise[]
  pin: string
  packPrice: number
  onPickChild: (id: string) => void
  onChanged: () => Promise<void>
  onExit: () => void
  onPrivacy: () => void
}

type Tab = 'exercices' | 'suivi' | 'profil'

export function Parent(p: Props) {
  const [tab, setTab] = useState<Tab>('exercices')
  const [editing, setEditing] = useState<Exercise | 'new' | null>(null)

  return (
    <div className="sheet">
      <header className="parent-head">
        <div>
          <div className="eyebrow">Espace parent</div>
          <h1>Bigou</h1>
        </div>
        <button className="btn small" onClick={p.onExit}>Retour au jeu</button>
      </header>

      {!editing && (
        <nav className="tabs" role="tablist">
          {([['exercices', 'Exercices'], ['suivi', 'Suivi'], ['profil', 'Profil']] as [Tab, string][]).map(([t, l]) => (
            <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{l}</button>
          ))}
        </nav>
      )}

      {editing ? (
        <Editor
          initial={editing === 'new' ? undefined : editing}
          nextPosition={p.exercises.length}
          onClose={() => setEditing(null)}
          onSaved={async () => { await p.onChanged(); setEditing(null) }}
        />
      ) : tab === 'exercices' ? (
        <ExerciseList {...p} onEdit={setEditing} />
      ) : tab === 'suivi' ? (
        <Stats child={p.child} children={p.children} exercises={p.exercises} onPickChild={p.onPickChild} />
      ) : (
        <Profile key={p.children.map(c => c.id + c.name + (c.mascot_name || '')).join()} {...p} />
      )}
    </div>
  )
}

function ExerciseList({ exercises, onChanged, onEdit }: Props & { onEdit: (e: Exercise | 'new') => void }) {
  const [confirm, setConfirm] = useState<string | null>(null)
  const [err, setErr] = useState('')
  const run = async (f: () => Promise<unknown>) => {
    setErr('')
    try { await f(); await onChanged() } catch { setErr('La modification a échoué. Vérifiez la connexion puis réessayez.') }
  }

  return (
    <div>
      <div className="list-head">
        <p className="muted">{exercises.filter(e => e.active).length} visibles pour l'enfant, dans cet ordre.</p>
        <button className="btn" onClick={() => onEdit('new')}>Nouvel exercice</button>
      </div>
      {err && <p className="error" role="alert">{err}</p>}
      <ul className="ex-list">
        {exercises.map((ex, i) => (
          <li key={ex.id} className={ex.active ? '' : 'off'}>
            <Thumb ex={ex} />
            <div className="ex-info">
              <b>{ex.title}</b>
              <span className="muted">{TYPES[ex.type].label} · {describe(ex)}</span>
            </div>
            <div className="ex-actions">
              <label className="switch" title={ex.active ? 'Visible' : 'Masqué'}>
                <input type="checkbox" id={`act-${ex.id}`} checked={ex.active} onChange={e => run(() => setExerciseActive(ex.id, e.target.checked))} />
                <span aria-hidden="true" />
                <span className="sr">{ex.active ? 'Visible' : 'Masqué'}</span>
              </label>
              <button className="icon-sm" onClick={() => run(() => moveExercise(exercises, ex.id, -1))} disabled={i === 0} aria-label="Monter">↑</button>
              <button className="icon-sm" onClick={() => run(() => moveExercise(exercises, ex.id, 1))} disabled={i === exercises.length - 1} aria-label="Descendre">↓</button>
              <button className="btn ghost small" onClick={() => onEdit(ex)}>Modifier</button>
              {confirm === ex.id ? (
                <span className="confirm">
                  <button className="btn danger small" onClick={() => run(() => deleteExercise(ex.id)).then(() => setConfirm(null))}>Supprimer</button>
                  <button className="btn ghost small" onClick={() => setConfirm(null)}>Garder</button>
                </span>
              ) : (
                <button className="btn ghost small" onClick={() => setConfirm(ex.id)} aria-label={`Supprimer ${ex.title}`}>Supprimer…</button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {exercises.length === 0 && <p className="empty-note">Aucun exercice. Créez-en un avec « Nouvel exercice ».</p>}
    </div>
  )
}

function describe(ex: Exercise) {
  const c = ex.config as unknown as Record<string, number | boolean | string>
  const rev = c.revision ? ' · révision' : ''
  if (ex.type === 'noeuds') {
    const k = ex.config as unknown as { size: number; skills: string[] }
    const L: Record<string, string> = { lire: 'lire', placer: 'placer', bouger: 'déplacer' }
    return `quadrillage ${k.size} × ${k.size}, ${k.skills.map(x => L[x]).join(', ')}${rev}`
  }
  if (ex.type === 'sens') {
    const k = ex.config as unknown as { themes: string[]; ecrire: boolean }
    const L: Record<string, string> = { organes: 'sens et organes', oeil: 'parties de l’œil', roleOeil: 'rôle de l’œil', illusion: 'illusions', nez: 'narines', oreille: 'oreille', os: 'plus petit os', role: 'quiz mélangé', sons: 'sons' }
    return `${k.themes.map(x => L[x]).join(', ')}${k.ecrire ? ', écrire les noms' : ''}${rev}`
  }
  if (ex.type === 'nombres') {
    const k = ex.config as unknown as { parts: string[]; max: number }
    const L: Record<string, string> = { lire: 'lire', ecrire: 'écrire', oral: 'oral', dizaines: 'dizaines/unités', comparer: 'comparer' }
    return `${k.parts.map(x => L[x]).join(', ')}, jusqu'à ${k.max}${rev}`
  }
  if (ex.type === 'masse') return `${c.objets} balles${Number(c.objets) > 2 ? ' (comparaison indirecte)' : ''}${rev}`
  if (ex.type === 'probleme') return `soustractions jusqu'à ${c.max}${c.choisir ? ", choisir le calcul" : ''}${rev}`
  if (ex.type === 'formes') {
    const k = ex.config as unknown as { jeux: string[] }
    const L: Record<string, string> = { carre: 'carré/rectangle', bords: 'bords droits/courbes', intrus: 'intrus' }
    return `${k.jeux.map(x => L[x]).join(', ')}${rev}`
  }
  if (ex.type === 'chateaux') return `${c.towers} tours, jusqu'à ${c.maxTotal} cubes${rev}`
  if (ex.type === 'mystere') return `${c.aide ? 'avec' : 'sans'} aide, ${c.strict ? 'un critère à la fois' : 'changements libres'}${rev}`
  if (ex.type === 'capacite') return `${c.compare === 'verser' ? "l'enfant verse" : c.compare === 'lire' ? 'résultat montré' : 'verser ou lire le résultat'}${rev}`
  if (ex.type === 'calcul' && c.astuces) return `amis de 10, doubles, +9, ±10, dizaines${rev}`
  if (ex.type === 'suite' && c.oral) return `consigne orale, de 1 en 1, ${c.min}–${c.max}${rev}`
  if (ex.type === 'calcul') {
    const k = ex.config as unknown as { op: string; steps: number[]; digits: number; find: string; limite?: number }
    const ops = k.op === '+' ? 'additions' : k.op === '-' ? 'soustractions' : 'additions et soustractions'
    const f = k.find === 'resultat' ? 'trouver le résultat' : k.find === 'manquant' ? 'trouver le nombre manquant' : 'résultat ou nombre manquant'
    if (k.limite) return `${ops}, ${[...k.steps].sort((a, b) => a - b).join(' ')}, jusqu'à ${k.limite}, ${f}${rev}`
    return `${ops}, ${[...k.steps].sort((a, b) => a - b).join(' ')}, ${k.digits} chiffre${k.digits > 1 ? 's' : ''}, ${f}`
  }
  if (ex.type === 'drapeaux') {
    const d = ex.config as unknown as { niveau: string; sens: string }
    return `${d.niveau === 'facile' ? 'pays faciles' : d.niveau === 'europe' ? 'Europe' : 'monde entier'}, ${d.sens === 'nom' ? 'drapeau → pays' : d.sens === 'drapeau' ? 'pays → drapeau' : 'dans les deux sens'}${rev}`
  }
  if (ex.type === 'continents') {
    const d = ex.config as unknown as { jeu: string; antarctique: boolean }
    return `${d.jeu === 'trouver' ? 'toucher' : d.jeu === 'nommer' ? 'nommer' : 'toucher + nommer'}, ${d.antarctique ? '7' : '6'} continents${rev}`
  }
  if (ex.type === 'cantons') {
    const d = ex.config as unknown as { jeu: string; region: string; questions: number }
    return `${d.region === 'romands' ? 'cantons romands' : '26 cantons'}, ${d.jeu === 'puzzle' ? `puzzle (${d.questions})` : d.jeu === 'trouver' ? 'toucher' : d.jeu === 'nommer' ? 'nommer' : 'toucher + nommer'}${rev}`
  }
  if (ex.type === 'dictee') {
    const d = ex.config as unknown as { list: string[]; modes: string[]; ardoise?: boolean }
    const L: Record<string, string> = { memo: 'regarde-cache-écris', ecrire: 'dictée', son: 'le bon son', fin: 'la fin du mot' }
    return `${d.list.length} mots${d.ardoise ? ' · ardoise' : ''} · ${d.modes.map(m => L[m]).join(', ')}${rev} : ${d.list.slice(0, 4).map(w => w.split('|')[0].trim()).join(', ')}${d.list.length > 4 ? '…' : ''}`
  }
  if (ex.type === 'son') {
    const a = ex.config as unknown as { focus: string[]; extra: boolean }
    return `${a.focus.length} mot${a.focus.length > 1 ? 's' : ''} à travailler${a.extra ? ' + mots au hasard' : ''} : ${a.focus.slice(0, 5).join(', ')}${a.focus.length > 5 ? '…' : ''}`
  }
  if (ex.type === 'alphabet') {
    const a = ex.config as unknown as { skills: string[]; capitals: boolean }
    const L: Record<string, string> = { suite: 'lettre qui manque', position: 'avant/après/entre', voyelles: 'voyelles', ranger: 'ranger des mots' }
    return a.skills.map(k => L[k]).join(', ') + (a.capitals ? ', majuscules' : '')
  }
  if (ex.type === 'paquets') return `nombres ${c.min}–${c.max}, ${c.extra ? 'balles en trop' : 'juste le bon nombre'}`
  if (ex.type === 'table') return `${c.size} × ${c.size}, nombres ${c.min}–${c.max}, ${c.mode === 'mixte' ? 'avec en-têtes à trouver' : 'sommes à trouver'}`
  if (ex.type === 'suite') return `de ${c.step} en ${c.step}, ${c.min}–${c.max}, ${c.blanks} case${Number(c.blanks) > 1 ? 's' : ''} vide${Number(c.blanks) > 1 ? 's' : ''}`
  return `${c.onlyTens ? 'dizaines' : 'dizaines + unités'}, ${c.min}–${c.max}`
}

function Profile({ uid, email, children, child, pin, packPrice, onChanged, onPrivacy }: Props) {
  const [price, setPrice] = useState(packPrice)
  const [names, setNames] = useState<Record<string, string>>(() => Object.fromEntries(children.map(c => [c.id, c.name])))
  const [newName, setNewName] = useState('')
  const [mascots, setMascots] = useState<Record<string, string>>(() => Object.fromEntries(children.map(c => [c.id, c.mascot_name || 'Bigou'])))
  const [newPin, setNewPin] = useState('')
  const [pw1, setPw1] = useState('')
  const [pw2, setPw2] = useState('')
  const [note, setNote] = useState<{ where: string; ok: boolean; text: string } | null>(null)
  const pending = pendingCount()

  const run = async (where: string, f: () => Promise<unknown>, ok: string) => {
    setNote(null)
    try { await f(); await onChanged(); setNote({ where, ok: true, text: ok }) }
    catch (e) {
      const msg = (e as { code?: string })?.code === 'weak_password' || (e as { code?: string })?.code === 'same_password'
        ? 'Choisissez un autre mot de passe (au moins 8 caractères, différent de l\'actuel).'
        : "L'enregistrement a échoué. Vérifiez la connexion puis réessayez."
      setNote({ where, ok: false, text: msg })
    }
  }
  const Note = ({ where }: { where: string }) =>
    note?.where === where ? <p className={note.ok ? 'ok-note' : 'error'} role={note.ok ? 'status' : 'alert'}>{note.text}</p> : null

  const pwOk = pw1.length >= 8 && pw1 === pw2

  return (
    <div className="settings">
      <section>
        <h3>Mon compte</h3>
        <p className="muted">Connecté avec <b>{email}</b></p>
        <button className="btn ghost small" onClick={onPrivacy}>Politique de confidentialité</button>
      </section>

      <section>
        <h3>Mot de passe</h3>
        <p className="muted">Pour vous connecter sans attendre un code par e-mail.</p>
        <div className="form-grid">
          <label className="field" htmlFor="pw1"><span>Nouveau mot de passe</span>
            <input id="pw1" type="password" autoComplete="new-password" value={pw1} onChange={e => setPw1(e.target.value)} />
            <small>Au moins 8 caractères.</small>
          </label>
          <label className="field" htmlFor="pw2"><span>Confirmer</span>
            <input id="pw2" type="password" autoComplete="new-password" value={pw2} onChange={e => setPw2(e.target.value)} />
            {pw2 && pw1 !== pw2 && <small className="error">Les deux mots de passe sont différents.</small>}
          </label>
        </div>
        <button className="btn ghost small" disabled={!pwOk} onClick={() => run('pw', async () => {
          const { error } = await supabase.auth.updateUser({ password: pw1 })
          if (error) throw error
          setPw1(''); setPw2('')
        }, 'Mot de passe modifié.')}>Changer le mot de passe</button>
        <Note where="pw" />
      </section>

      <section>
        <h3>Code parent</h3>
        <p className="muted">Les 4 chiffres qui protègent cet espace sur l'iPad. Code actuel : {pin.replace(/./g, '•')}</p>
        <div className="row">
          <input id="new-pin" className="code-input short" inputMode="numeric" maxLength={4} placeholder="Nouveau code" value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))} />
          <button className="btn ghost small" disabled={newPin.length !== 4} onClick={() => run('pin', async () => { await setPin(uid, newPin); setNewPin('') }, 'Code parent modifié.')}>Changer le code</button>
        </div>
        <Note where="pin" />
      </section>

      <section>
        <h3>Équipe de copains</h3>
        <TeamSettings uid={uid} child={child} onChanged={() => void onChanged()} />
      </section>

      <section>
        <h3>Album de vignettes</h3>
        <p className="muted">Prix d'une pochette de 5 vignettes. Une question réussie du premier coup rapporte 1 étoile (environ 5 à 10 par partie). L'album compte 52 vignettes.</p>
        <div className="row">
          <div className="stepper">
            <button type="button" onClick={() => setPrice(p => Math.max(1, p - 1))} aria-label="Moins cher">−</button>
            <input id="pack-price" inputMode="numeric" value={price} onChange={e => { const n = Number(e.target.value.replace(/\D/g, '')); if (!Number.isNaN(n)) setPrice(Math.min(100, n)) }} />
            <button type="button" onClick={() => setPrice(p => Math.min(100, p + 1))} aria-label="Plus cher">+</button>
          </div>
          <span className="muted">étoiles</span>
          <button className="btn ghost small" disabled={price === packPrice || price < 1} onClick={() => run('price', () => setPackPrice(uid, price), 'Prix enregistré.')}>Enregistrer</button>
        </div>
        <Note where="price" />
      </section>

      <section>
        <h3>Enfants</h3>
        {children.map(c => (
          <div className="row" key={c.id}>
            <input id={`name-${c.id}`} aria-label="Prénom" value={names[c.id] ?? ''} maxLength={40} onChange={e => setNames(n => ({ ...n, [c.id]: e.target.value }))} />
            <button className="btn ghost small" disabled={!names[c.id]?.trim() || names[c.id] === c.name} onClick={() => run('kids', () => renameChild(c.id, names[c.id]), 'Prénom enregistré.')}>Renommer</button>
          </div>
        ))}
        <p className="muted">Classe (HarmoS) : sert à adapter les exercices de départ et les recommandations.</p>
        {children.map(c => (
          <div className="row" key={'lv' + c.id}>
            <span className="mascot-label">{c.name}</span>
            <div className="seg" role="group" aria-label={`Classe de ${c.name}`}>
              {Array.from({ length: 8 }, (_, i) => i + 1).map(n => (
                <button type="button" key={n} aria-pressed={(c.level ?? 4) === n}
                  onClick={() => (c.level ?? 4) !== n && run('kids', () => setChildLevel(c.id, n), 'Classe enregistrée.')}>{n}P</button>
              ))}
            </div>
          </div>
        ))}
        <p className="muted">Le nom de la loutre, à choisir avec votre enfant :</p>
        {children.map(c => (
          <div className="row" key={'m' + c.id}>
            <span className="mascot-label">🦦 {c.name}</span>
            <input id={`mascot-${c.id}`} aria-label={`Nom de la mascotte de ${c.name}`} maxLength={20} value={mascots[c.id] ?? ''} onChange={e => setMascots(m => ({ ...m, [c.id]: e.target.value }))} />
            <button className="btn ghost small" disabled={!mascots[c.id]?.trim() || mascots[c.id] === (c.mascot_name || 'Bigou')} onClick={() => run('kids', () => setMascotName(c.id, mascots[c.id]), 'Nom de la loutre enregistré.')}>Enregistrer</button>
          </div>
        ))}
        <div className="row">
          <input id="new-child" placeholder="Prénom d'un autre enfant" value={newName} maxLength={40} onChange={e => setNewName(e.target.value)} />
          <button className="btn ghost small" disabled={!newName.trim()} onClick={() => run('kids', async () => { await addChild(newName); setNewName('') }, 'Enfant ajouté.')}>Ajouter</button>
        </div>
        <Note where="kids" />
      </section>

      <section>
        <h3>Synchronisation</h3>
        <p className="muted">Les exercices créés depuis votre téléphone apparaissent sur l'iPad à la prochaine ouverture du jeu.</p>
        <p className="muted">{pending ? `${pending} réponse${pending > 1 ? 's' : ''} en attente d'envoi (hors ligne).` : 'Toutes les réponses sont synchronisées.'}</p>
        <button className="btn ghost small" onClick={() => supabase.auth.signOut()}>Se déconnecter de cet appareil</button>
      </section>
    </div>
  )
}
