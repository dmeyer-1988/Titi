import { useEffect, useMemo, useRef, useState } from 'react'
import { Star } from './Balls'
import { CombienQ } from './CombienQ'
import { EntoureQ } from './EntoureQ'
import { makeRound, type Question } from './generate'
import { SuiteQ } from './SuiteQ'
import { TableQ } from './TableQ'
import { AlphaQ } from './AlphaQ'
import { SonQ, SonRule } from './SonQ'
import { CalcQ } from './CalcQ'
import { PaquetsQ } from './PaquetsQ'
import { NoeudsQ } from './NoeudsQ'
import { ChateauxQ } from './ChateauxQ'
import { MystereQ } from './MystereQ'
import { CapaciteQ } from './CapaciteQ'
import { DicteeQ } from './DicteeQ'
import { NombresQ } from './NombresQ'
import { MasseQ } from './MasseQ'
import { ProblemeQ } from './ProblemeQ'
import { FormesQ } from './FormesQ'
import { SensQ } from './SensQ'
import { PART_NAME, explainSens, organesPrompt } from './sens'
import { explainNombres } from './nombres'
import { billeName, explainMasse } from './masse'
import { problemeCalc } from './probleme'
import { explainFormes } from './formes'
import { CantonQ, ContinentQ, DrapeauQ } from './GeoQ'
import { WORLD, cantonByCode, continentById } from './geo'
import { makeQuestion, parseList, speech as dicteeSpeech, tips as dicteeTips } from './dictee'
import { moveText, nodeName } from './noeuds'
import { ruleText } from './chateaux'
import { explainCapacite } from './capacite'
import { calcAnswer, opSign } from './calcul'
import { isTrap } from './sons'
import { LETTER_NAME } from './alphabet'
import { say, sounds } from './audio'
import type { Exercise } from './types'
import { words } from './words'
import { Mascot } from '../mascot/Mascot'
import { Celebrate, Fireworks } from '../mascot/Fireworks'

export interface AttemptDraft {
  exercise_id: string | null
  exercise_type: Exercise['type']
  /** compétence de la carte, quand la partie vient d'un nœud du chemin */
  skill_id?: string | null
  prompt: Record<string, unknown>
  expected: string
  given: string
  correct: boolean
  first_try: boolean
}

export interface RoundItem { ex: Exercise; q: Question }

interface Props {
  exercise: Exercise
  /** Défi du jour : questions venant de plusieurs exercices. */
  items?: RoundItem[]
  /** Appelé une fois à la fin de la partie. */
  onFinished?: (stars: number, total: number) => void
  childName?: string
  /** Mode test (espace parent) : rien n'est enregistré. */
  test?: boolean
  /** Compétence de la carte : les réponses y sont rattachées (attempts.skill_id). */
  skill?: string
  onRecord?: (a: AttemptDraft) => void
  onExit: () => void
}

const cap1 = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
const PRAISE = ['Bravo', 'Super', 'Génial', 'Parfait', 'Excellent']

export function Runner({ exercise, items, onFinished, childName, test, skill, onRecord, onExit }: Props) {
  const build = (): RoundItem[] => items ?? makeRound(exercise).map(q => ({ ex: exercise, q }))
  const [round, setRound] = useState<RoundItem[]>(build)
  const [idx, setIdx] = useState(0)
  const [results, setResults] = useState<boolean[]>([])
  const [phase, setPhase] = useState<'play' | 'solved' | 'end'>('play')
  const [msg, setMsg] = useState<{ kind: 'ok' | 'no'; title: string; sub?: string } | null>(null)
  // Règle affichée avant la partie (son on/om) ou à la demande.
  const [rule, setRule] = useState(!items && exercise.type === 'son' && exercise.config.showRule !== false)
  // tries = erreurs sur la case en cours ; misses = erreurs sur toute la question (pour l'étoile)
  const tries = useRef(0)
  const misses = useRef(0)
  // Série de réponses justes du premier coup d'affilée (🔥 dès 3, fête à 5 et 10)
  const [streak, setStreak] = useState(0)
  const [party, setParty] = useState<string | null>(null)
  const q = round[idx]?.q
  const ex = round[idx]?.ex ?? exercise
  const name = childName?.trim()
  const caps = ex.type === 'alphabet' && ex.config.capitals
  const L = (l: string) => (caps ? l.toUpperCase() : l)

  const prompt = useMemo(() => {
    if (!q) return { text: '', speech: '' }
    if (ex.type === 'entoure' && q.kind === 'collection')
      return { text: <>Entoure la collection de <strong>{q.target}</strong> balles de tennis.</>, speech: `Entoure la collection de ${words(q.target)} balles de tennis.` }
    if (ex.type === 'combien')
      return { text: <>Combien de balles de tennis ?</>, speech: 'Combien de balles de tennis ?' }
    if (q.kind === 'calc') {
      const W = (k: 'a' | 'b' | 'c') => (q.blank === k ? 'combien' : words(q[k]))
      const text = q.blank === 'c' ? <>Calcule.</> : <>Trouve le nombre qui manque.</>
      return { text, speech: `${W('a')} ${q.op === '+' ? 'plus' : 'moins'} ${W('b')}, égale ${W('c')} ?` }
    }
    if (q.kind === 'drapeau')
      return q.sens === 'nom'
        ? { text: <>À quel pays est ce drapeau ?</>, speech: 'À quel pays est ce drapeau ?' }
        : { text: <>Trouve le drapeau : <strong>{q.answer.name}</strong></>, speech: `Trouve le drapeau. ${q.answer.name}.` }
    if (q.kind === 'continent') {
      const c = continentById(q.id)
      return q.mode === 'trouver'
        ? { text: <>Touche <strong>{c.de}</strong> sur la carte.</>, speech: `Touche ${c.de} sur la carte.` }
        : { text: <>Comment s'appelle le continent en couleur ?</>, speech: "Comment s'appelle le continent en couleur ?" }
    }
    if (q.kind === 'canton') {
      const c = cantonByCode(q.code)
      if (q.mode === 'puzzle') return { text: <>Glisse le canton <strong>{c.de}</strong> à sa place.</>, speech: `Glisse le canton ${c.de} à sa place sur la carte.` }
      if (q.mode === 'trouver') return { text: <>Touche le canton <strong>{c.de}</strong>.</>, speech: `Touche le canton ${c.de}.` }
      return { text: <>Comment s'appelle le canton en bleu ?</>, speech: "Comment s'appelle le canton en bleu ?" }
    }
    if (q.kind === 'dictee') {
      const e = q.entry
      if (q.retry) return { text: <>Tu l'as raté tout à l'heure : écoute et écris-le encore.</>, speech: dicteeSpeech(e) }
      if (q.mode === 'ecrire') return { text: <>Écoute bien et écris.</>, speech: dicteeSpeech(e) }
      if (q.mode === 'memo') return { text: <>Regarde bien, puis écris de mémoire.</>, speech: `Regarde bien : ${e.text}` }
      if (q.mode === 'son') return { text: <>Quel son manque ?</>, speech: `${e.text}. Quel son manque ?` }
      return { text: <>Comment finit le mot ?</>, speech: `${e.text}. Comment finit le mot ?` }
    }
    if (q.kind === 'noeuds') {
      const N = nodeName(q.answer), T = q.thing.name
      if (q.skill === 'lire') return { text: <>Sur quel nœud est {T} {q.thing.emoji} ?</>, speech: `Sur quel nœud est ${T} ?` }
      if (q.skill === 'placer') return { text: <>Place {T} {q.thing.emoji} sur le nœud <strong>{N}</strong>.</>, speech: `Place ${T} sur le nœud ${N.split('').join(' ')}. Touche le bon nœud.` }
      const m = moveText(q.move!)
      return { text: <>{cap1(T)} {q.thing.emoji} part du nœud <strong>{nodeName(q.at)}</strong> et avance de {m}. Touche le nœud d'arrivée.</>, speech: `${cap1(T)} part du nœud ${nodeName(q.at).split('').join(' ')} et avance de ${m}. Touche le nœud d'arrivée.` }
    }
    if (q.kind === 'mystere')
      return { text: <>Trouve le <strong>château mystère</strong> ! Change un seul critère à la fois.</>, speech: "Trouve le château mystère ! Après chaque essai, je te dis combien de critères sont corrects. Change un seul critère à la fois." }
    if (q.kind === 'chateaux')
      return { text: <>Construis le château : {q.towers} tours qui respectent les 2 conditions.</>, speech: `Construis un château de ${words(q.total)} cubes. ${ruleText(q)} Essaie, vérifie, puis ajuste.` }
    if (q.kind === 'capacite')
      return q.mode === 'verser'
        ? { text: <>Qui contient le plus ? Verse le <strong style={{ color: q.a.color }}>{q.a.name}</strong> dans le <strong style={{ color: q.b.color }}>{q.b.name}</strong> pour comparer.</>, speech: `Qui contient le plus ? Le récipient ${q.a.name} est plein. Verse-le dans le ${q.b.name} pour comparer.` }
        : { text: <>Qui contient le plus ?</>, speech: `On a rempli le ${q.a.name} jusqu'en haut, puis on l'a versé dans le ${q.b.name}. Lequel contient le plus ?` }
    if (q.kind === 'sens') {
      if (q.part === 'organes') { const t = organesPrompt(q); return { text: <>{t}</>, speech: t } }
      if (q.part === 'role') return { text: <>Choisis la bonne réponse.</>, speech: q.item.q }
      if (q.part === 'visage') return { text: <>{q.ask}</>, speech: q.ask }
      if (q.part === 'oeil' || q.part === 'oreille' || q.part === 'nez') {
        const n = PART_NAME[q.target]
        if (q.ask && q.mode === 'toucher') return { text: <>{q.ask}</>, speech: q.ask }
        if (q.mode === 'toucher') return { text: <>Touche <strong>{n}</strong>.</>, speech: `Touche ${n}.` }
        if (q.mode === 'nommer') return { text: <>Comment s'appelle cette partie ?</>, speech: "Regarde la flèche. Comment s'appelle cette partie ?" }
        return { text: <>Écris le nom de cette partie.</>, speech: 'Regarde la flèche, et écris le nom de cette partie.' }
      }
      if (q.part === 'illusion') {
        const t = q.fig === 'ebbinghaus' ? 'Quel rond orange est le plus grand ?' : q.fig === 'ponzo' ? 'Quelle barre rouge est la plus longue ?' : 'Quelle ligne est la plus longue ?'
        return { text: <>{t}</>, speech: t + ' Regarde bien !' }
      }
      return { text: <>Écoute les deux sons 🔊</>, speech: 'Écoute les deux sons, puis réponds.' }
    }
    if (q.kind === 'nombres') {
      if (q.part === 'lire') return { text: <>Écris ce nombre en chiffres.</>, speech: 'Lis le nombre écrit en lettres, et écris-le en chiffres.' }
      if (q.part === 'oral') return { text: <>Écoute le nombre 🔊 et écris-le en chiffres.</>, speech: words(q.n) }
      if (q.part === 'ecrire') return { text: <>Comment s'écrit ce nombre en lettres ?</>, speech: "Comment s'écrit ce nombre en lettres ? Lis bien chaque réponse." }
      if (q.variant === 'decompose') return { text: <>Décompose le nombre en dizaines et unités.</>, speech: `Combien de dizaines et combien d'unités dans ${words(q.n)} ?` }
      if (q.variant === 'combien') return { text: <>Combien de dizaines ?</>, speech: `Combien de dizaines dans ${words(q.n)} ?` }
      if (q.variant === 'compose') return { text: <>Quel est ce nombre ?</>, speech: `${q.d} dizaines et ${q.u} unités, ça fait quel nombre ?` }
      if (q.variant === 'ranger') return { text: <>Range les nombres du <strong>plus petit</strong> au <strong>plus grand</strong>.</>, speech: 'Range les nombres du plus petit au plus grand. Touche d’abord le plus petit.' }
      return { text: <>Compare : <strong>&lt;</strong>, <strong>&gt;</strong> ou <strong>=</strong> ?</>, speech: 'Compare les deux nombres : plus petit que, plus grand que, ou égal ?' }
    }
    if (q.kind === 'masse') {
      if (q.ask === 'comparer') {
        const [a, b] = q.pair!.map(i => q.items[i])
        return { text: <>On n'a jamais pesé la <strong style={{ color: a.color }}>{a.name}</strong> avec la <strong style={{ color: b.color }}>{b.name}</strong>. Laquelle est la plus lourde ?</>, speech: `Regarde les balances. On n'a jamais pesé ${billeName(a)} avec ${billeName(b)}. Laquelle est la plus lourde ?` }
      }
      const w = q.ask === 'lourd' ? 'lourde' : 'légère'
      return { text: <>Regarde les balances. Quelle balle est la plus <strong>{w}</strong> ?</>, speech: `Regarde les balances. Quelle balle est la plus ${w} ?` }
    }
    if (q.kind === 'probleme')
      return { text: <>Lis le problème et trouve la réponse.</>, speech: `${q.text} ${q.ask}` }
    if (q.kind === 'formes') {
      if (q.variant === 'classer') return { text: <>Est-ce un carré, un rectangle, ou ni l'un ni l'autre ?</>, speech: "Est-ce un carré, un rectangle, ou ni l'un ni l'autre ?" }
      if (q.variant === 'touche-carres') return { text: <>Touche tous les <strong>carrés</strong>.</>, speech: 'Touche tous les carrés, puis appuie sur « C’est bon ».' }
      if (q.variant === 'compter') return { text: <>Combien de bords <strong>{q.count === 'droits' ? 'droits' : 'courbes'}</strong> a cette forme ?</>, speech: `Combien de bords ${q.count} a cette forme ?` }
      if (q.variant === 'trier') return q.trier === 'courbe'
        ? { text: <>Touche les formes qui ont <strong>au moins un bord courbe</strong>.</>, speech: 'Touche les formes qui ont au moins un bord courbe.' }
        : { text: <>Touche les formes qui n'ont <strong>que des bords droits</strong>.</>, speech: "Touche les formes qui n'ont que des bords droits." }
      return { text: <>Trouve l'<strong>intrus</strong> : la forme qui ne va pas avec les autres.</>, speech: "Trouve l'intrus : la forme qui ne va pas avec les autres. Puis choisis le critère." }
    }
    if (q.kind === 'suite' && q.oral) {
      const down = q.seq[1] < q.seq[0]
      return { text: <>Écoute bien la consigne 🔊 et écris les nombres.</>, speech: `Compte de 1 en 1${down ? ' en reculant' : ''}, de ${words(q.seq[0])} jusqu'à ${words(q.seq[q.seq.length - 1])}. Écris tous les nombres.` }
    }
    if (q.kind === 'paquets')
      return { text: <>Fais des paquets de 10 pour obtenir <strong>{q.target}</strong> balles.</>, speech: `Fais des paquets de 10 pour obtenir ${words(q.target)} balles. Entoure 10 balles avec ton doigt.` }
    if (q.kind === 'son') return { text: <>Complète le mot avec <strong>on</strong> ou <strong>om</strong>.</>, speech: `Complète le mot ${q.word} avec o, n, ou o, m.` }
    if (q.kind === 'alpha') {
      if (q.skill === 'suite') return { text: <>Quelle lettre manque ?</>, speech: "Quelle lettre manque dans l'alphabet ?" }
      if (q.skill === 'position') {
        if (q.rel === 'entre') return { text: <>Quelle lettre vient entre <strong>{L(q.a)}</strong> et <strong>{L(q.b!)}</strong> ?</>, speech: `Quelle lettre vient entre ${LETTER_NAME[q.a]} et ${LETTER_NAME[q.b!]} ?` }
        const w = q.rel === 'avant' ? 'juste avant' : 'juste après'
        return { text: <>Quelle lettre vient {w} <strong>{L(q.a)}</strong> ?</>, speech: `Quelle lettre vient ${w} ${LETTER_NAME[q.a]} ?` }
      }
      if (q.skill === 'voyelles') return { text: <>Touche toutes les <strong>voyelles</strong>.</>, speech: 'Touche toutes les voyelles.' }
      return { text: <>Range les mots dans l'ordre alphabétique.</>, speech: "Range les mots dans l'ordre alphabétique. Regarde bien la première lettre de chaque mot." }
    }
    if (q.kind === 'table')
      return { text: <>Complète les cases vides du tableau.</>, speech: 'Complète les cases vides du tableau. Touche une case vide, puis écris le nombre.' }
    return { text: <>Complète la suite.</>, speech: 'Complète la suite. Trouve les nombres qui manquent.' }
  }, [q, ex.type])

  // Consigne orale : l'app la dit toute seule au début de chaque question.
  useEffect(() => {
    if (phase !== 'play' || !q || !((q.kind === 'suite' && q.oral) || q.kind === 'dictee' || q.kind === 'probleme' || (q.kind === 'nombres' && q.part === 'oral'))) return
    const t = setTimeout(() => say(prompt.speech), 450)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, phase])

  const onAttempt = (given: string, expected: string, correct: boolean) => {
    const first = tries.current === 0
    if (!test && onRecord) {
      onRecord({
        exercise_id: ex.id,
        exercise_type: ex.type,
        skill_id: skill ?? null,
        prompt: q as unknown as Record<string, unknown>,
        expected, given, correct, first_try: first,
      })
    }
    if (correct) {
      sounds.good()
      if (q.kind !== 'collection') setMsg(null)
      // Questions à plusieurs cases : chaque case repart « du premier coup ».
      if (q.kind === 'table' || q.kind === 'alpha' || q.kind === 'son') tries.current = 0
    } else {
      tries.current++
      misses.current++
      sounds.bad()
      const hint = q.kind === 'drapeau'
        ? (q.sens === 'nom' ? 'Regarde bien les couleurs et les formes du drapeau.' : `Ça, c'est le drapeau : ${given}. Cherche encore !`)
        : q.kind === 'continent'
        ? (q.mode === 'trouver' ? `Ça, c'est ${WORLD.continents.find(x => x.name === given)?.de ?? given}. Cherche encore !` : 'Regarde où il se trouve : en haut, en bas, à gauche, à droite ?')
        : q.kind === 'canton'
        ? (q.mode === 'puzzle' ? 'Pas tout à fait. Regarde sa forme et les cantons voisins, puis essaie ailleurs.'
          : q.mode === 'trouver' ? `Ça, c'est : ${given}. Cherche encore !`
          : 'Regarde où il se trouve sur la carte, et ses voisins.')
        : q.kind === 'dictee'
        ? (q.mode === 'son' ? (q.blank === 'im' || q.blank === 'in' ? 'Regarde la lettre juste après : un p, un b ou un m ?' : 'Ce mot-là, il faut le retenir par cœur. Essaie un autre son !')
          : q.mode === 'fin' ? 'Regarde le petit mot devant (un, une, ton, ta…) et pense à la liste.'
          : 'Regarde bien la correction, puis réécris-le.')
        : q.kind === 'noeuds'
        ? (q.skill === 'lire' ? "Descends jusqu'à la lettre de la colonne, puis va à gauche jusqu'au chiffre de la ligne."
          : q.skill === 'placer' ? `Ça, c'est le nœud ${given}. Trouve d'abord la colonne (la lettre en bas), puis la ligne (le chiffre à gauche).`
          : `Ça, c'est le nœud ${given}. Pose ton doigt sur ${nodeName(q.at)} et compte les nœuds un par un.`)
        : q.kind === 'sens'
        ? (q.part === 'illusion' ? 'Regarde les traits pointillés : ils montrent la vraie taille.'
          : q.part === 'sons' ? 'Réécoute les deux sons, un après l’autre.'
          : q.part === 'visage' ? 'Les yeux pour voir, le nez pour sentir, les oreilles pour entendre.'
          : q.part === 'oeil' || q.part === 'oreille' || q.part === 'nez' ? (q.mode === 'ecrire' ? 'Vérifie chaque lettre, et les accents.' : 'Regarde bien le dessin.')
          : 'Relis bien chaque réponse.')
        : q.kind === 'nombres'
        ? (q.variant === 'symbole' ? "Compare d'abord les dizaines. Si elles sont pareilles, compare les unités. La pointe montre le plus petit."
          : q.variant === 'ranger' ? "Cherche d'abord le plus petit : regarde les dizaines."
          : q.part === 'ecrire' ? 'Lis bien : le premier mot dit les dizaines (septante = 7 dizaines).'
          : q.part === 'oral' ? 'Réécoute le nombre avec le haut-parleur.'
          : 'Les dizaines, c’est le chiffre de gauche ; les unités, celui de droite.')
        : q.kind === 'masse'
        ? (q.ask === 'comparer' ? 'Trouve une balle qui a été pesée avec les deux. Est-elle plus lourde ou plus légère que chacune ?' : 'Le plateau qui descend porte la balle la plus lourde. Attention : la plus grosse n’est pas forcément la plus lourde !')
        : q.kind === 'probleme'
        ? 'Relis le problème. Est-ce qu’on en enlève, ou est-ce qu’on en ajoute ?'
        : q.kind === 'formes'
        ? (q.variant === 'intrus' ? (q.crit === 'convexe' || q.crit === 'creux' ? 'Regarde si une forme a un « creux », un coin qui rentre vers l’intérieur.' : 'Regarde bien ce que les autres formes ont toutes en commun.')
          : q.variant === 'compter' ? 'Suis le contour avec ton doigt et compte chaque bord.'
          : q.variant === 'classer' ? 'Un carré et un rectangle ont 4 angles droits. Le carré a 4 côtés pareils.'
          : 'Regarde bien chaque forme.')
        : q.kind === 'capacite'
        ? "Regarde bien : est-ce que l'eau a débordé ? Ou est-ce que le récipient n'est pas plein ?"
        : q.kind === 'calc' && q.tip
        ? 'Utilise l’astuce !'
        : q.kind === 'suite' && q.oral
        ? 'Réécoute la consigne avec le haut-parleur. On avance de 1 à chaque fois.'
        : q.kind === 'paquets'
        ? (Number(given) < Number(expected) ? 'Il te manque des balles : ajoute un paquet de 10 ou des balles seules.' : 'Tu en as trop : enlève des balles.')
        : q.kind === 'calc'
        ? (q.blank === 'a' ? "Fais le calcul à l'envers pour retrouver le premier nombre." : q.op === '+' ? 'Compte en avançant de 1 en 1 depuis le premier nombre.' : 'Compte en reculant de 1 en 1 depuis le premier nombre.')
        : q.kind === 'son'
        ? (isTrap(q.word) ? "C'est un mot piège : il ne suit pas la règle !" : 'Regarde la lettre juste après : est-ce un m, un b ou un p ?')
        : q.kind === 'alpha'
        ? (q.skill === 'voyelles' ? "Ce n'est pas une voyelle. Cherche encore !"
          : q.skill === 'ranger' ? "Regarde la première lettre de chaque mot. Laquelle vient en premier dans l'alphabet ?"
          : "Récite l'alphabet dans ta tête : a, b, c, d…")
        : q.kind === 'table'
        ? 'Additionne le nombre de la ligne et celui de la colonne.'
        : q.kind === 'suite'
        ? `Regarde de combien on avance à chaque fois.`
        : ex.type === 'entoure' ? 'Compte les paquets de 10.' : "Compte d'abord les paquets de 10, puis les balles seules."
      setMsg({ kind: 'no', title: 'Essaie encore !', sub: hint })
    }
  }

  const onSolved = () => {
    const first = misses.current === 0
    setResults(r => { const x = [...r]; x[idx] = first; return x })
    setPhase('solved')
    const run = first ? streak + 1 : 0
    setStreak(run)
    if (run === 5 || run === 10 || run === 15) setParty(`Super série de ${run} ! Tu es en feu !`)
    const praise = (run >= 3 ? `Tu es en feu${name ? ' ' + name : ''} ! 🔥` : (first ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : 'Bien joué') + (name ? ' ' + name : '') + ' !')
    let sub = ''
    if (q.kind === 'collection') {
      const t = q.target, p = Math.floor(t / 10), u = t % 10
      sub = `${p} paquet${p > 1 ? 's' : ''} de 10${u ? ` et ${u} balle${u > 1 ? 's' : ''}` : ''} = ${t} (${words(t)})`
      say(`${words(t)} balles ! ${first ? praise : ''}`)
    } else if (q.kind === 'drapeau') {
      sub = `${q.answer.flag} ${q.answer.name}`
      say(`${q.answer.name}. ${praise}`)
    } else if (q.kind === 'continent') {
      const c = continentById(q.id)
      sub = c.name
      say(`${c.name}. ${praise}`)
    } else if (q.kind === 'canton') {
      const c = cantonByCode(q.code)
      sub = q.mode === 'puzzle' ? `Le canton ${c.de} est à sa place !` : `Le canton ${c.de} (${c.code}).`
      say(`${c.name}. ${praise}`)
    } else if (q.kind === 'dictee') {
      sub = first ? `« ${q.entry.text} » : bien écrit !` : (dicteeTips(q.entry, ex.type === 'dictee' ? parseList(ex.config.list) : [])[0] ?? `« ${q.entry.text} »`)
      say(`${q.entry.text}. ${praise}`)
    } else if (q.kind === 'noeuds') {
      sub = q.skill === 'bouger' ? `${cap1(q.thing.name)} arrive sur le nœud ${nodeName(q.answer)}.` : `${cap1(q.thing.name)} est sur le nœud ${nodeName(q.answer)} : colonne ${nodeName(q.answer)[0]}, ligne ${nodeName(q.answer).slice(1)}.`
      say(`${nodeName(q.answer).split('').join(' ')}. ${praise}`)
    } else if (q.kind === 'mystere') {
      sub = 'Tu as trouvé le château mystère en ajustant un critère à la fois !'
      say(`${praise} Tu as trouvé le château mystère !`)
    } else if (q.kind === 'chateaux') {
      sub = `${q.answer.join(' + ')} = ${q.total} cubes. Tu as bien ajusté tes essais !`
      say(praise)
    } else if (q.kind === 'sens') {
      sub = explainSens(q)
      say(praise)
    } else if (q.kind === 'nombres') {
      sub = explainNombres(q)
      say(`${q.part === 'ecrire' || q.part === 'lire' || q.part === 'oral' ? words(q.n) + '. ' : ''}${praise}`)
    } else if (q.kind === 'masse') {
      sub = explainMasse(q)
      say(praise)
    } else if (q.kind === 'probleme') {
      sub = `${problemeCalc(q)}. ${q.ask.replace('?', '').trim()} : ${q.answer}.`
      say(`${words(q.answer)} ! ${praise}`)
    } else if (q.kind === 'formes') {
      sub = explainFormes(q)
      say(praise)
    } else if (q.kind === 'capacite') {
      sub = explainCapacite(q)
      say(`${praise} ${sub}`)
    } else if (q.kind === 'paquets') {
      const t = q.target, p = Math.floor(t / 10), u = t % 10
      sub = `${p} paquet${p > 1 ? 's' : ''} de 10${u ? ` et ${u} balle${u > 1 ? 's' : ''}` : ''} = ${t} (${words(t)})`
      say(`${words(t)} balles ! ${praise}`)
    } else if (q.kind === 'calc') {
      sub = `${q.a} ${opSign(q.op)} ${q.b} = ${q.c}`
      say(`${words(calcAnswer(q))} ! ${praise}`)
    } else if (q.kind === 'son') {
      sub = isTrap(q.word) ? `« ${q.word} » est un mot piège : apprends-le par cœur.` : `« ${q.word} »`
      say(`${q.word}. ${praise}`)
    } else if (q.kind === 'alpha') {
      if (q.skill === 'suite') sub = q.seq.map(L).join('  ')
      else if (q.skill === 'position') sub = q.rel === 'entre' ? `Entre ${L(q.a)} et ${L(q.b!)}, il y a ${L(q.answer)}.` : q.rel === 'avant' ? `Avant ${L(q.a)}, il y a ${L(q.answer)}.` : `Après ${L(q.a)}, il y a ${L(q.answer)}.`
      else if (q.skill === 'voyelles') sub = `Les voyelles : ${['a', 'e', 'i', 'o', 'u', 'y'].map(L).join(' ')}`
      else { const o = [...q.words].sort((a, b) => a[0].localeCompare(b[0])); sub = `${o.join(', ')} (${o.map(w => L(w[0])).join(', ')})` }
      say(praise)
    } else if (q.kind === 'table') {
      sub = first ? 'Tableau complet, sans une seule erreur !' : `Tableau complet ! ${misses.current} erreur${misses.current > 1 ? 's' : ''} corrigée${misses.current > 1 ? 's' : ''}.`
      say(praise)
    } else if (q.kind === 'suite') {
      const down = q.seq[1] < q.seq[0]
      sub = `On ${down ? 'recule' : 'avance'} de ${q.step} à chaque fois.`
      say(praise)
    }
    setMsg({ kind: 'ok', title: praise, sub })
  }

  const next = () => {
    tries.current = 0
    misses.current = 0
    setMsg(null)
    // Dictée : un mot raté revient une fois à la fin de la partie.
    let len = round.length
    if (q.kind === 'dictee' && !q.retry && results[idx] === false) {
      setRound(r => [...r, { ex, q: { ...makeQuestion('ecrire', q.entry), retry: true } }])
      len++
    }
    if (idx + 1 < len) { setIdx(idx + 1); setPhase('play') }
    else {
      setPhase('end')
      sounds.fanfare()
      const s = results.filter(Boolean).length
      say(endMessage(s, round.length, name))
      onFinished?.(s, round.length)
    }
  }

  const restart = () => {
    setRound(build()); setIdx(0); setResults([]); setPhase('play'); setMsg(null); setStreak(0); tries.current = 0; misses.current = 0
  }

  const stars = results.filter(Boolean).length

  return (
    <div className="runner">
      <div className="runner-top">
        <button className="back" onClick={onExit} aria-label="Retour au menu">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          Menu
        </button>
        <div className="runner-title">{exercise.title}{test && <span className="pill">Test</span>}</div>
        {items && ex && <span className="pill muted from-game">{ex.title}</span>}
      </div>

      <div className="progress" aria-label={`Question ${Math.min(idx + 1, round.length)} sur ${round.length}`}>
        {round.map((_, i) => (
          results[i] ? <Star key={i} className="dot-star" />
            : <span key={i} className={'dot' + (results[i] === false ? ' done' : '') + (i === idx && phase !== 'end' ? ' now' : '')} />
        ))}
        <span className="count">{Math.min(idx + 1, round.length)} / {round.length}</span>
        {streak >= 3 && phase !== 'end' && <span className="fire-chip" key={streak} aria-label={`Série de ${streak}`}>🔥 {streak}</span>}
      </div>
      {party && <Celebrate text={party} onDone={() => setParty(null)} />}

      {rule ? (
        <SonRule onClose={() => setRule(false)} cta={idx === 0 && phase === 'play' && results.length === 0 ? "J'ai compris, on joue !" : 'Revenir au jeu'} />
      ) : phase === 'end' ? (
        <div className="end">
          {stars / round.length >= 0.6 && <Fireworks duration={3000} bursts={7} />}
          <Mascot size="lg" mood="cheer" text={endMessage(stars, round.length, name)} />
          <div className="stars">
            {Array.from({ length: stars }, (_, i) => <span key={i} style={{ animationDelay: `${i * 0.12}s` }}><Star /></span>)}
          </div>
          <div className="big">{stars} / {round.length}</div>
          <div className="end-actions">
            {!items && <button className="btn" onClick={restart}>Rejouer</button>}
            <button className="btn ghost" onClick={onExit}>Menu</button>
          </div>
        </div>
      ) : (
        <>
          <div className="prompt">
            <button className="icon-btn" onClick={() => say(prompt.speech)} aria-label="Écouter la consigne">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" /><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" /></svg>
            </button>
            <span>{prompt.text}</span>
            {ex.type === 'son' && <button className="btn ghost small rule-btn" onClick={() => setRule(true)}>La règle</button>}
          </div>
          {ex.type === 'entoure' && q.kind === 'collection' && (
            <>
              <div className="hint">Dessine un rond avec ton doigt autour de la bonne collection.</div>
              <EntoureQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={s => setMsg({ kind: 'no', title: 'Presque !', sub: s })} />
            </>
          )}
          {ex.type === 'combien' && q.kind === 'collection' && (
            <CombienQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'drapeau' && <DrapeauQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'continent' && <ContinentQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'canton' && <CantonQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'dictee' && (
            <DicteeQ key={idx} q={q} list={ex.type === 'dictee' ? parseList(ex.config.list) : []} ardoise={ex.type === 'dictee' && ex.config.ardoise} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'noeuds' && (
            <NoeudsQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'mystere' && (
            <MystereQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={s => setMsg({ kind: 'no', title: 'Ton essai', sub: s })} />
          )}
          {q.kind === 'chateaux' && (
            <ChateauxQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={s => setMsg({ kind: 'no', title: 'Ajuste !', sub: s })} />
          )}
          {q.kind === 'capacite' && (
            <CapaciteQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'sens' && <SensQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'nombres' && <NombresQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'masse' && <MasseQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'probleme' && <ProblemeQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'formes' && <FormesQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />}
          {q.kind === 'paquets' && (
            <>
              <div className="hint">Entoure 10 balles avec ton doigt pour faire un paquet. Touche une balle pour l'ajouter seule.</div>
              <PaquetsQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={s => setMsg({ kind: 'no', title: 'Presque !', sub: s })} />
            </>
          )}
          {q.kind === 'calc' && (
            <CalcQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'son' && (
            <SonQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'alpha' && (
            <AlphaQ key={idx} q={q} capitals={caps} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'table' && (
            <TableQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          {q.kind === 'suite' && (
            <SuiteQ key={idx} q={q} onAttempt={onAttempt} onSolved={onSolved} onNudge={() => {}} />
          )}
          <div className="feedback" aria-live="polite">
            {msg ? (
              <Mascot
                size="sm"
                mood={msg.kind === 'ok' ? 'cheer' : 'think'}
                text={<><b className={'msg ' + msg.kind}>{msg.title}</b>{msg.sub && <small>{msg.sub}</small>}</>}
                speak={msg.kind === 'no' && msg.sub ? msg.sub : false}
              />
            ) : <span />}
            {phase === 'solved' && (
              <button className="btn" onClick={next} autoFocus>{idx + 1 < round.length || (q.kind === 'dictee' && !q.retry && results[idx] === false) ? 'Suivant' : 'Voir mes étoiles'}</button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function endMessage(s: number, total: number, name?: string) {
  const n = name ? `, ${name}` : ''
  const r = s / total
  return r >= 0.9 ? `Champion${n} !` : r >= 0.6 ? `Très bien joué${n} !` : `Bon match${n}, on rejoue ?`
}
