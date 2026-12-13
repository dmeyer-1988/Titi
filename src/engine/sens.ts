// « Les sens » : la vue, l'odorat, l'ouïe (organes, parties de l'œil et de l'oreille, rôles,
// illusions d'optique, sons aigus/graves, forts/faibles, courts/longs).
import type { SensConfig, SensPart } from './types'

export const SENS = [
  { id: 'vue', sens: 'la vue', verbe: 'voir', organe: 'les yeux', icon: '👁️' },
  { id: 'odorat', sens: "l'odorat", verbe: 'sentir', organe: 'le nez', icon: '👃' },
  { id: 'ouie', sens: "l'ouïe", verbe: 'entendre', organe: 'les oreilles', icon: '👂' },
] as const
/** Les deux autres sens, seulement comme mauvaises réponses. */
const AUTRES = [
  { sens: 'le goût', verbe: 'goûter', organe: 'la langue' },
  { sens: 'le toucher', verbe: 'toucher', organe: 'la peau' },
]

export type OeilPart = 'paupiere' | 'cils' | 'iris' | 'pupille'
export type OreillePart = 'pavillon' | 'lobe' | 'conduit' | 'tympan' | 'osselets' | 'cochlee' | 'marteau' | 'enclume' | 'etrier'
export type NezPart = 'narines' | 'boutNez' | 'bouche' | 'joue'
export type VisagePart = 'yeux' | 'nez' | 'oreilles' | 'bouche' | 'cheveux' | 'peau'
export type BodyPart = OeilPart | OreillePart | NezPart | VisagePart

export const PART_NAME: Record<BodyPart, string> = {
  paupiere: 'la paupière', cils: 'les cils', iris: "l'iris", pupille: 'la pupille',
  pavillon: 'le pavillon', lobe: 'le lobe', conduit: 'le conduit auditif', tympan: 'le tympan', osselets: 'les osselets', cochlee: 'la cochlée',
  marteau: 'le marteau', enclume: "l'enclume", etrier: "l'étrier",
  narines: 'les narines', boutNez: 'le bout du nez', bouche: 'la bouche', joue: 'la joue',
  yeux: 'les yeux', nez: 'le nez', oreilles: 'les oreilles', cheveux: 'les cheveux', peau: 'la peau',
}
/** Le mot à écrire (sans article). */
export const PART_WORD: Partial<Record<BodyPart, string>> = {
  paupiere: 'paupière', cils: 'cils', iris: 'iris', pupille: 'pupille', pavillon: 'pavillon', lobe: 'lobe', tympan: 'tympan',
  etrier: 'étrier', narines: 'narines',
}
export const PART_ROLE: Record<BodyPart, string> = {
  paupiere: 'La paupière protège l’œil : elle se ferme.',
  cils: 'Les cils arrêtent les poussières.',
  iris: 'L’iris est la partie colorée de l’œil. Il règle la taille de la pupille.',
  pupille: 'La pupille est le trou noir au milieu de l’iris : elle laisse entrer la lumière.',
  pavillon: 'Le pavillon est la partie de l’oreille qu’on voit : il attrape les sons.',
  lobe: 'Le lobe est le bas tout mou de l’oreille.',
  conduit: 'Le conduit auditif amène les sons jusqu’au tympan.',
  tympan: 'Le tympan est une peau très fine dans l’oreille. Les sons le font bouger.',
  osselets: 'Les osselets (marteau, enclume, étrier) envoient les signaux vers le cerveau.',
  cochlee: 'La cochlée ressemble à un escargot.',
  marteau: 'Le marteau est un des trois osselets.',
  enclume: 'L’enclume est un des trois osselets.',
  etrier: 'L’étrier est le plus petit os du corps. Il est dans l’oreille, derrière le tympan.',
  narines: 'Le nez a deux narines : les odeurs entrent par là. Les poils arrêtent les poussières.',
  boutNez: 'Le bout du nez.', bouche: 'La bouche.', joue: 'La joue.',
  yeux: 'Les yeux : la vue, voir.', nez: 'Le nez : l’odorat, sentir.', oreilles: 'Les oreilles : l’ouïe, entendre.', cheveux: 'Les cheveux.', peau: 'La peau.',
}
// Les parties de la liste du test reviennent plus souvent (paupière, pupille, iris).
const OEIL: OeilPart[] = ['paupiere', 'pupille', 'iris', 'paupiere', 'pupille', 'iris', 'cils']
const OEIL_ALL: OeilPart[] = ['paupiere', 'cils', 'iris', 'pupille']
// À situer pour le test : le tympan, le pavillon et le lobe.
const OREILLE: OreillePart[] = ['pavillon', 'lobe', 'tympan']
const OREILLE_ALL: OreillePart[] = ['pavillon', 'lobe', 'conduit', 'tympan', 'osselets', 'cochlee']

export type QuizTopic = 'oeil' | 'nez' | 'oreille' | 'os' | 'illusion'
export interface QuizItem { q: string; good: string; bad: string[]; why: string; pic?: 'oeil' | 'nez' | 'oreille'; topic: QuizTopic }

/** Les questions sur le rôle des parties (d'après les fiches de la classe). */
export const QUIZ: QuizItem[] = [
  { pic: 'oeil', q: 'À quoi sert la pupille ?', good: 'À laisser entrer la lumière dans l’œil.', bad: ['À donner la couleur des yeux.', 'À protéger l’œil des poussières.'], why: 'La pupille est un trou : la lumière entre par là.', topic: 'oeil' },
  { pic: 'oeil', q: 'Que fait la pupille quand il y a beaucoup de lumière ?', good: 'Elle devient toute petite.', bad: ['Elle devient très grande.', 'Elle change de couleur.'], why: 'Trop de lumière : la pupille se ferme presque, pour protéger l’œil.', topic: 'oeil' },
  { pic: 'oeil', q: 'Que fait la pupille dans le noir ?', good: 'Elle devient grande.', bad: ['Elle devient toute petite.', 'Elle disparaît.'], why: 'Dans le noir, la pupille s’ouvre pour laisser entrer le plus de lumière possible.', topic: 'oeil' },
  { pic: 'oeil', q: 'Qu’est-ce que l’iris ?', good: 'La partie colorée de l’œil.', bad: ['Le trou noir au milieu de l’œil.', 'La peau qui ferme l’œil.'], why: 'L’iris donne la couleur des yeux : bleus, verts, bruns…', topic: 'oeil' },
  { pic: 'oeil', q: 'À quoi sert l’iris ?', good: 'À régler la taille de la pupille.', bad: ['À arrêter les poussières.', 'À entendre les sons.'], why: 'L’iris agrandit ou rétrécit la pupille selon la lumière.', topic: 'oeil' },
  { pic: 'oeil', q: 'À quoi sert la paupière ?', good: 'À protéger l’œil : elle se ferme.', bad: ['À laisser entrer la lumière.', 'À donner la couleur des yeux.'], why: 'La paupière ferme l’œil quand on dort ou quand quelque chose arrive vers lui.', topic: 'oeil' },
  { pic: 'oeil', q: 'À quoi servent les cils ?', good: 'À arrêter les poussières.', bad: ['À voir les couleurs.', 'À sentir les odeurs.'], why: 'Les cils sont comme une barrière contre les poussières.', topic: 'oeil' },
  { pic: 'oeil', q: 'Où se trouve la pupille ?', good: 'Au milieu de l’iris.', bad: ['Sur la paupière.', 'Au bout des cils.'], why: 'La pupille est le rond noir au centre de l’iris.', topic: 'oeil' },
  { q: 'Qu’est-ce qu’une illusion d’optique ?', good: 'Une image qui trompe nos yeux et notre cerveau.', bad: ['Une maladie des yeux.', 'Des lunettes pour mieux voir.'], why: 'On croit voir quelque chose qui n’est pas vrai : par exemple deux lignes pareilles qui ont l’air différentes.', topic: 'illusion' },
  { pic: 'nez', q: 'Comment s’appellent les deux trous du nez ?', good: 'Les narines.', bad: ['Les pupilles.', 'Les lobes.'], why: 'Le nez a deux narines.', topic: 'nez' },
  { pic: 'nez', q: 'Combien de narines a le nez ?', good: 'Deux.', bad: ['Une.', 'Trois.'], why: 'Le nez est composé de deux narines et de poils.', topic: 'nez' },
  { pic: 'nez', q: 'À quoi servent les poils du nez ?', good: 'À arrêter les poussières.', bad: ['À sentir les odeurs.', 'À tenir le nez au chaud.'], why: 'Les odeurs traversent les poils, qui arrêtent les poussières.', topic: 'nez' },
  { pic: 'nez', q: 'À quoi sert le nez ?', good: 'À respirer et à sentir les odeurs.', bad: ['À entendre et à voir.', 'À goûter les aliments.'], why: 'Le nez sert à respirer et à sentir les odeurs.', topic: 'nez' },
  { pic: 'nez', q: 'Qui reconnaît les odeurs ?', good: 'Le cerveau.', bad: ['Les narines.', 'Les poils du nez.'], why: 'Les odeurs entrent par les narines et sont transmises au cerveau, qui les reconnaît.', topic: 'nez' },
  { pic: 'nez', q: 'Par où entrent les odeurs ?', good: 'Par les narines.', bad: ['Par les oreilles.', 'Par la bouche seulement.'], why: 'Les odeurs sont dans l’air qu’on respire : elles entrent par les narines.', topic: 'nez' },
  { pic: 'oreille', q: 'Quel est le plus petit os du corps ?', good: 'L’étrier.', bad: ['Le lobe.', 'Le petit doigt.'], why: 'L’étrier est un des trois osselets. Il pourrait tenir dans la lettre « u » !', topic: 'os' },
  { pic: 'oreille', q: 'Où se trouve le plus petit os du corps ?', good: 'Dans l’oreille.', bad: ['Dans le nez.', 'Dans le pied.'], why: 'L’étrier se trouve dans l’oreille, derrière le tympan.', topic: 'os' },
  { pic: 'oreille', q: 'Qu’est-ce que le tympan ?', good: 'Une peau très fine dans l’oreille.', bad: ['Un os du nez.', 'Le bas mou de l’oreille.'], why: 'Le tympan est une peau très fine, tendue comme un tambour.', topic: 'oreille' },
  { pic: 'oreille', q: 'Que font les sons quand ils arrivent dans l’oreille ?', good: 'Ils frappent le tympan et le font bouger.', bad: ['Ils sortent par le nez.', 'Ils s’arrêtent sur le lobe.'], why: 'Les sons frappent le tympan, qui fait bouger les osselets. Les signaux vont au cerveau.', topic: 'oreille' },
  { pic: 'oreille', q: 'Comment s’appellent les trois petits os de l’oreille ?', good: 'Les osselets.', bad: ['Les narines.', 'Les cils.'], why: 'Le marteau, l’enclume et l’étrier sont les osselets.', topic: 'os' },
  { pic: 'oreille', q: 'Qu’est-ce que le lobe ?', good: 'Le bas tout mou de l’oreille.', bad: ['Une peau fine dans l’oreille.', 'Un os de l’oreille.'], why: 'Le lobe est en bas du pavillon, tout mou.', topic: 'oreille' },
  { pic: 'oreille', q: 'Qu’est-ce que le pavillon ?', good: 'La partie de l’oreille qu’on voit.', bad: ['Le plus petit os du corps.', 'Le trou du nez.'], why: 'Le pavillon est l’oreille qu’on voit sur le côté de la tête. Il attrape les sons.', topic: 'oreille' },
  { pic: 'oreille', q: 'Les mouvements de l’air produits par les sons s’appellent…', good: 'Les ondes.', bad: ['Les odeurs.', 'Les signaux.'], why: 'Les ondes sont des mouvements de l’air produits par les sons.', topic: 'oreille' },
  { topic: 'oeil', pic: 'oeil', q: 'Qu’est-ce que la pupille ?', good: 'Le trou noir au milieu de l’iris.', bad: ['La partie colorée de l’œil.', 'La peau qui ferme l’œil.'], why: 'La pupille est un trou noir : c’est par là que la lumière entre.' },
  { topic: 'illusion', q: 'Dans une illusion d’optique, qui se trompe ?', good: 'Nos yeux et notre cerveau.', bad: ['Le dessin.', 'Personne.'], why: 'Le dessin ne change pas : ce sont nos yeux et notre cerveau qui se trompent.' },
  { topic: 'illusion', q: 'Deux lignes ont l’air de tailles différentes. Comment être sûr ?', good: 'On les mesure avec une règle.', bad: ['On regarde encore plus fort.', 'On ferme un œil.'], why: 'Avec une illusion, on ne peut pas faire confiance à ses yeux : on mesure !' },
  { topic: 'nez', pic: 'nez', q: 'Que fait le cerveau avec les odeurs ?', good: 'Il les reconnaît.', bad: ['Il les arrête.', 'Il les transforme en sons.'], why: 'Les odeurs circulent jusqu’au cerveau, qui les reconnaît.' },
  { topic: 'os', pic: 'oreille', q: 'L’étrier est si petit qu’il pourrait tenir…', good: 'Dans la lettre « u ».', bad: ['Dans une main.', 'Dans une chaussure.'], why: 'L’étrier est minuscule : il pourrait tenir dans la lettre « u » !' },
  { topic: 'os', pic: 'oreille', q: 'L’étrier est derrière…', good: 'Le tympan.', bad: ['Le lobe.', 'La pupille.'], why: 'Les sons font bouger le tympan, puis les osselets : le marteau, l’enclume et l’étrier.' },
]

export type IllusionFig = 'muller' | 'ebbinghaus' | 'ponzo'
export interface Tone { freq: number; gain: number; dur: number }
export type SonProp = 'aigu' | 'grave' | 'fort' | 'faible' | 'court' | 'long'

type BodyMode = 'toucher' | 'nommer' | 'ecrire'
export type SensQuestion =
  | { kind: 'sens'; part: 'organes'; from: 'sens' | 'verbe' | 'organe'; to: 'sens' | 'verbe' | 'organe'; given: string; icon?: string; options: string[]; answer: string }
  | { kind: 'sens'; part: 'visage'; target: VisagePart; ask: string }
  | { kind: 'sens'; part: 'oeil' | 'oreille' | 'nez'; mode: BodyMode; target: BodyPart; options?: string[]; ask?: string }
  | { kind: 'sens'; part: 'role'; item: QuizItem; options: string[] }
  | { kind: 'sens'; part: 'illusion'; fig: IllusionFig; diff: number; answer: 'a' | 'b' | 'pareil' }
  | { kind: 'sens'; part: 'sons'; prop: SonProp; tones: [Tone, Tone]; answer: 0 | 1 }

/** Dans l'ordre de la feuille du test. */
export const SENS_ORDER: SensPart[] = ['organes', 'oeil', 'roleOeil', 'illusion', 'nez', 'oreille', 'os']
export const SENS_LABEL: Record<SensPart, string> = {
  organes: 'Les 3 sens et leurs organes',
  oeil: 'Les parties de l’œil',
  roleOeil: 'Le rôle des parties de l’œil',
  illusion: 'Les illusions d’optique',
  nez: 'Les narines',
  oreille: 'Le tympan, le pavillon, le lobe',
  os: 'Le plus petit os du corps',
  role: 'À quoi ça sert ? (tout mélangé)',
  sons: 'Aigu, fort, long ?',
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const pickOne = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export const sensParts = (c: SensConfig): SensPart[] => (c.themes?.length ? c.themes : SENS_ORDER)

/** Les questions du quiz, tirées sans répétition par thème. */
type Draw = (topic: QuizTopic | null) => QuizItem
function quizDeck(): Draw {
  const decks = new Map<string, QuizItem[]>()
  return topic => {
    const k = topic ?? 'all'
    let d = decks.get(k)
    if (!d || !d.length) { d = shuffle(QUIZ.filter(x => !topic || x.topic === topic)); decks.set(k, d) }
    return d.pop()!
  }
}

export function sensRound(c: SensConfig, n: number): SensQuestion[] {
  const parts = sensParts(c)
  const order: SensPart[] = []
  while (order.length < n) order.push(...shuffle([...parts]))
  const draw = quizDeck()
  const used = new Set<string>()
  const out: SensQuestion[] = []
  for (let i = 0; out.length < n && i < n * 8; i++) {
    const q = sensQuestion(order[out.length], !!c.ecrire, draw)
    const k = sensKey(q)
    if (used.has(k) && i < n * 6) continue
    used.add(k)
    out.push(q)
  }
  return out
}

function roleQuestion(item: QuizItem): SensQuestion {
  return { kind: 'sens', part: 'role', item, options: shuffle([item.good, ...item.bad]) }
}

function body(part: 'oeil' | 'oreille' | 'nez', target: BodyPart, mode: BodyMode, pool: BodyPart[], ask?: string): SensQuestion {
  if (mode === 'nommer') {
    const others = shuffle(pool.filter(x => x !== target)).slice(0, 3)
    return { kind: 'sens', part, mode, target, ask, options: shuffle([target, ...others]).map(x => PART_NAME[x]) }
  }
  return { kind: 'sens', part, mode, target, ask }
}

const ROLE_TOUCH: { target: OeilPart; ask: string }[] = [
  { target: 'pupille', ask: 'Touche la partie qui laisse entrer la lumière.' },
  { target: 'pupille', ask: 'Touche le trou noir au milieu de l’iris.' },
  { target: 'paupiere', ask: 'Touche la partie qui protège l’œil en se fermant.' },
  { target: 'iris', ask: 'Touche la partie colorée de l’œil.' },
  { target: 'iris', ask: 'Touche la partie qui règle la taille de la pupille.' },
  { target: 'cils', ask: 'Touche ce qui arrête les poussières.' },
]

export function sensQuestion(part: SensPart, ecrire: boolean, draw: Draw = quizDeck()): SensQuestion {
  const r = Math.random()
  switch (part) {
    case 'organes': {
      const s = pickOne(SENS)
      if (r < 0.5) {
        const target: VisagePart = s.id === 'vue' ? 'yeux' : s.id === 'odorat' ? 'nez' : 'oreilles'
        const le = s.id === 'odorat' ? 'le' : 'les'
        const ask = pickOne([`Touche l'organe de ${s.sens}.`, `Avec quoi peut-on ${s.verbe} ? Touche-${le}.`, `Touche ${s.organe}.`])
        return { kind: 'sens', part: 'visage', target, ask }
      }
      const kinds = ['sens', 'verbe', 'organe'] as const
      const from = pickOne(kinds)
      const to = pickOne(kinds.filter(k => k !== from))
      const pool = [...SENS, ...AUTRES].filter(x => x[to] !== s[to]).map(x => x[to])
      const options = shuffle([s[to], ...shuffle(pool).slice(0, 3)])
      return { kind: 'sens', part, from, to, given: s[from], icon: from === 'organe' ? s.icon : undefined, options, answer: s[to] }
    }
    case 'oeil': {
      const target = pickOne(OEIL)
      return body('oeil', target, ecrire && r < 0.4 ? 'ecrire' : r < 0.7 ? 'toucher' : 'nommer', OEIL_ALL)
    }
    case 'roleOeil': {
      if (r < 0.45) { const t = pickOne(ROLE_TOUCH); return body('oeil', t.target, 'toucher', OEIL_ALL, t.ask) }
      return roleQuestion(draw('oeil'))
    }
    case 'illusion': {
      if (r < 0.3) return roleQuestion(draw('illusion'))
      const fig = pickOne(['muller', 'muller', 'ebbinghaus', 'ponzo'] as const)
      // Le plus souvent, les deux sont pareils : c'est l'illusion. Parfois ils sont vraiment différents.
      if (Math.random() < 0.7) return { kind: 'sens', part, fig, diff: 0, answer: 'pareil' }
      const ab = Math.random() < 0.5 ? 'a' : 'b'
      return { kind: 'sens', part, fig, diff: ab === 'a' ? 0.28 : -0.28, answer: ab }
    }
    case 'nez': {
      const pool: BodyPart[] = ['narines', 'pupille', 'lobe', 'cils', 'tympan']
      if (r < 0.3) return body('nez', 'narines', 'toucher', pool, 'Touche une narine.')
      if (ecrire && r < 0.5) return body('nez', 'narines', 'ecrire', pool)
      if (r < 0.62) return body('nez', 'narines', 'nommer', pool)
      return roleQuestion(draw('nez'))
    }
    case 'oreille': {
      const target = pickOne(OREILLE)
      return body('oreille', target, ecrire && r < 0.35 ? 'ecrire' : r < 0.7 ? 'toucher' : 'nommer', OREILLE_ALL)
    }
    case 'os': {
      const pool: BodyPart[] = ['etrier', 'marteau', 'enclume', 'tympan', 'lobe']
      if (r < 0.3) return body('oreille', 'etrier', 'toucher', pool, 'Touche le plus petit os du corps : l’étrier.')
      if (ecrire && r < 0.48) return body('oreille', 'etrier', 'ecrire', pool)
      if (r < 0.6) return body('oreille', 'etrier', 'nommer', pool)
      return roleQuestion(draw('os'))
    }
    case 'sons': {
      const prop = pickOne(['aigu', 'grave', 'fort', 'faible', 'court', 'long'] as const)
      const base: Tone = { freq: 440, gain: 0.5, dur: 0.8 }
      let t1: Tone, t2: Tone
      if (prop === 'aigu' || prop === 'grave') { t1 = { ...base, freq: rnd(150, 230) }; t2 = { ...base, freq: rnd(800, 1200) } }
      else if (prop === 'fort' || prop === 'faible') { t1 = { ...base, gain: 0.06 }; t2 = { ...base, gain: 0.7 } }
      else { t1 = { ...base, dur: 0.18 }; t2 = { ...base, dur: 1.5 } }
      // t2 = le plus aigu / fort / long
      const swap = Math.random() < 0.5
      const tones: [Tone, Tone] = swap ? [t2, t1] : [t1, t2]
      const wantHigh = prop === 'aigu' || prop === 'fort' || prop === 'long'
      const idxHigh: 0 | 1 = swap ? 0 : 1
      return { kind: 'sens', part, prop, tones, answer: wantHigh ? idxHigh : ((1 - idxHigh) as 0 | 1) }
    }
    default:
      return roleQuestion(draw(null))
  }
}

export function sensKey(q: SensQuestion): string {
  switch (q.part) {
    case 'organes': return 'so' + q.given + q.to
    case 'oeil': case 'oreille': case 'nez': return 'sp' + q.target + q.mode + (q.ask ?? '')
    case 'visage': return 'sv' + q.ask
    case 'role': return 'sr' + q.item.q
    case 'illusion': return 'si' + q.fig + q.answer + Math.random()
    case 'sons': return 'ss' + q.prop + Math.random()
  }
}

/** Écrit juste ? (sans tenir compte des majuscules, de l'article ni des espaces) */
export function sameWord(typed: string, want: string): boolean {
  const n = (s: string) => s.trim().toLowerCase().replace(/’/g, "'").replace(/^(le|la|les|l')\s*/, '').replace(/\s+/g, ' ')
  return n(typed) === n(want)
}

export const SON_WORD: Record<SonProp, string> = { aigu: 'le plus aigu', grave: 'le plus grave', fort: 'le plus fort', faible: 'le plus faible', court: 'le plus court', long: 'le plus long' }

const LABEL_KIND = { sens: 'le sens', verbe: 'le verbe', organe: "l'organe" } as const
export const organesPrompt = (q: Extract<SensQuestion, { part: 'organes' }>) => {
  const g = q.given
  if (q.from === 'sens' && q.to === 'organe') return `Quel est l'organe de ${g} ?`
  if (q.from === 'sens' && q.to === 'verbe') return `Quel est le verbe de ${g} ?`
  if (q.from === 'verbe' && q.to === 'organe') return `Avec quel organe peut-on ${g} ?`
  if (q.from === 'verbe' && q.to === 'sens') return `« ${g.charAt(0).toUpperCase() + g.slice(1)} », c'est quel sens ?`
  if (q.from === 'organe' && q.to === 'sens') return `${g.charAt(0).toUpperCase() + g.slice(1)} : quel est ce sens ?`
  return `${g.charAt(0).toUpperCase() + g.slice(1)} ${g === 'le nez' ? 'sert' : 'servent'} à… ? Trouve ${LABEL_KIND[q.to]}.`
}

export function explainSens(q: SensQuestion): string {
  switch (q.part) {
    case 'organes': {
      const s = [...SENS].find(x => x[q.from] === q.given)!
      return `${s.sens.charAt(0).toUpperCase() + s.sens.slice(1)} → ${s.verbe} → ${s.organe}.`
    }
    case 'oeil': case 'oreille': case 'nez': case 'visage': return PART_ROLE[q.target]
    case 'role': return q.item.why
    case 'illusion': return q.answer === 'pareil' ? 'Ils sont exactement pareils ! C’est une illusion d’optique : nos yeux et notre cerveau se trompent.' : 'Cette fois, ils étaient vraiment différents. Pour être sûr, on mesure !'
    case 'sons': return q.prop === 'aigu' || q.prop === 'grave' ? 'Un son aigu est haut comme un sifflet ; un son grave est bas comme un gros tambour.' : q.prop === 'fort' || q.prop === 'faible' ? 'Un son fort fait beaucoup de bruit ; un son faible, très peu.' : 'Un son court s’arrête vite ; un son long dure longtemps.'
  }
}
