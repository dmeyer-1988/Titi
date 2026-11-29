// « Les problèmes » : petits problèmes soustractifs, lus à voix haute.
import type { ProblemeConfig } from './types'

export interface ProblemeQuestion {
  kind: 'probleme'
  text: string
  /** la question seule (affichée en gras) */
  ask: string
  a: number
  b: number
  answer: number
  /** l'enfant choisit d'abord le bon calcul */
  choisir: boolean
  /** quel genre de problème (pour l'aide) */
  genre: 'retrait' | 'comparaison' | 'partie' | 'perdu'
}

const KIDS: [string, 'il' | 'elle'][] = [['Léa', 'elle'], ['Noah', 'il'], ['Emma', 'elle'], ['Liam', 'il'], ['Zoé', 'elle'], ['Hugo', 'il'], ['Mila', 'elle'], ['Nathan', 'il'], ['Chloé', 'elle'], ['Timaé', 'il']]
const THINGS = [
  { p: 'billes', g: 'f' }, { p: 'cartes', g: 'f' }, { p: 'bonbons', g: 'm' }, { p: 'autocollants', g: 'm' },
  { p: 'balles de tennis', g: 'f' }, { p: 'crayons', g: 'm' }, { p: 'pommes', g: 'f' }, { p: 'images', g: 'f' },
] as const

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const pickOne = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)]
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export function problemeQuestion(c: ProblemeConfig): ProblemeQuestion {
  const max = Math.max(10, Math.min(100, c.max || 20))
  const a = rnd(Math.min(8, max), max)
  // on enlève un petit nombre (≤ 10) le plus souvent, comme en classe
  const b = rnd(2, Math.max(2, Math.min(a - 1, max <= 20 ? a - 1 : Math.random() < 0.6 ? 10 : a - 1)))
  const [k1, p1] = pickOne(KIDS)
  let [k2] = pickOne(KIDS)
  while (k2 === k1) k2 = pickOne(KIDS)[0]
  const t = pickOne(THINGS)
  const en = t.p
  const genre = pickOne(['retrait', 'retrait', 'comparaison', 'partie', 'perdu'] as const)
  const choisir = !!c.choisir
  if (genre === 'retrait') {
    const verb = pickOne([`${p1} en donne ${b} à ${k2}`, `${p1} en perd ${b} à la récré`, `${p1} en utilise ${b}`])
    return { kind: 'probleme', genre, choisir, a, b, answer: a - b, text: `${k1} a ${a} ${en}. ${cap(verb)}.`, ask: `Combien lui en reste-t-il ?` }
  }
  if (genre === 'comparaison') {
    return { kind: 'probleme', genre, choisir, a, b, answer: a - b, text: `${k1} a ${a} ${en}. ${k2} en a ${b}.`, ask: `Combien ${k1} a-t-${p1} de ${en} de plus que ${k2} ?` }
  }
  if (genre === 'partie') {
    const other = t.g === 'f' ? ['rouges', 'bleues'] : ['rouges', 'bleus']
    return { kind: 'probleme', genre, choisir, a, b, answer: a - b, text: `Dans une boîte, il y a ${a} ${en}. ${b} sont ${other[0]}, les autres sont ${other[1]}.`, ask: `Combien de ${en} sont ${other[1]} ?` }
  }
  const c2 = a - b
  return { kind: 'probleme', genre, choisir, a, b: c2, answer: b, text: `Ce matin, ${k1} avait ${a} ${en}. Ce soir, ${p1} n'en a plus que ${c2}.`, ask: `Combien de ${en} ${k1} a-t-${p1} perdu${t.g === 'f' ? 'es' : 's'} ?` }
}

/** Le bon calcul, écrit comme en classe. */
export const problemeCalc = (q: ProblemeQuestion) => `${q.a} − ${q.b} = ${q.answer}`

export function problemeHint(q: ProblemeQuestion): string {
  if (q.genre === 'comparaison') return `Pour trouver « combien de plus », on enlève le petit nombre du grand : ${q.a} − ${q.b}.`
  if (q.genre === 'partie') return `Toute la boîte, c'est ${q.a}. On enlève ceux qu'on connaît déjà : ${q.a} − ${q.b}.`
  if (q.genre === 'perdu') return `Il y en avait ${q.a}, il en reste ${q.b}. Combien faut-il enlever à ${q.a} pour arriver à ${q.b} ?`
  return `Il y en avait ${q.a}, on en enlève ${q.b} : ${q.a} − ${q.b}.`
}
