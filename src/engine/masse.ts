// « La balance » : comparer des masses, directement ou en passant par un 3e objet.
import type { MasseConfig } from './types'

export interface Bille { id: number; name: string; color: string; size: number }

/** Une pesée : l'objet de gauche, celui de droite, et ce que montre la balance. */
export interface Pesee { left: number; right: number }

export interface MasseQuestion {
  kind: 'masse'
  items: Bille[]
  /** masses cachées (même indice que items) ; deux objets peuvent peser pareil */
  weights: number[]
  pesees: Pesee[]
  /** lourd = le plus lourd ; leger = le plus léger ; comparer = deux objets jamais pesés ensemble */
  ask: 'lourd' | 'leger' | 'comparer'
  /** comparer : les deux objets à comparer */
  pair?: [number, number]
}

const BILLES = [
  { name: 'rouge', color: '#D6453A' },
  { name: 'bleue', color: '#2D6A9F' },
  { name: 'verte', color: '#2F8F55' },
  { name: 'jaune', color: '#E8B923' },
  { name: 'violette', color: '#9B6FA8' },
]

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export function masseQuestion(c: MasseConfig): MasseQuestion {
  const n = Math.max(2, Math.min(4, c.objets || 3))
  const cols = shuffle([...BILLES]).slice(0, n)
  // masses toutes différentes, sauf parfois deux égales (pas les deux extrêmes)
  const order = shuffle(Array.from({ length: n }, (_, i) => i))
  const weights: number[] = []
  order.forEach((obj, rank) => { weights[obj] = (rank + 1) * 10 })
  // La taille ne dit rien de la masse : la plus lourde n'est pas toujours la plus grosse.
  const items: Bille[] = cols.map((b, i) => ({ id: i, ...b, size: rnd(0, 2) }))
  if (n === 2) {
    const ask = Math.random() < 0.5 ? 'lourd' : 'leger'
    return { kind: 'masse', items, weights, pesees: [{ left: 0, right: 1 }], ask }
  }
  // Une chaîne de pesées entre voisins dans l'ordre des masses : léger–moyen, moyen–lourd…
  const pesees: Pesee[] = []
  for (let k = 0; k < n - 1; k++) {
    const a = order[k], b = order[k + 1]
    pesees.push(Math.random() < 0.5 ? { left: a, right: b } : { left: b, right: a })
  }
  shuffle(pesees)
  const r = Math.random()
  if (r < 0.45) return { kind: 'masse', items, weights, pesees, ask: 'comparer', pair: Math.random() < 0.5 ? [order[0], order[n - 1]] : [order[n - 1], order[0]] }
  return { kind: 'masse', items, weights, pesees, ask: r < 0.75 ? 'lourd' : 'leger' }
}

export const billeName = (b: Bille) => `la balle ${b.name}`

export function masseAnswer(q: MasseQuestion): number {
  if (q.ask === 'comparer') { const [a, b] = q.pair!; return q.weights[a] > q.weights[b] ? a : b }
  const w = q.weights
  const best = q.ask === 'lourd' ? Math.max(...w) : Math.min(...w)
  return w.indexOf(best)
}

export function explainMasse(q: MasseQuestion): string {
  const sorted = q.items.map(b => b.id).sort((a, b) => q.weights[a] - q.weights[b])
  if (q.items.length === 2) {
    const [l, h] = sorted
    return `La balance penche du côté de ${billeName(q.items[h])} : elle est plus lourde que ${billeName(q.items[l])}.`
  }
  return 'Du plus léger au plus lourd : ' + sorted.map(i => q.items[i].name).join(' < ') + '.'
}
