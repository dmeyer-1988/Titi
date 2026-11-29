// « Les nombres » : mot-nombre ↔ écriture chiffrée, dizaines et unités, comparer.
import type { NombresConfig, NombrePart } from './types'
import { words } from './words'

export interface NombresQuestion {
  kind: 'nombres'
  part: NombrePart
  /** le nombre de la question (pour « comparer » : le nombre de gauche) */
  n: number
  /** lire / ecrire / oral / dizaines : variantes */
  variant?: 'decompose' | 'compose' | 'combien' | 'ranger' | 'symbole'
  /** ecrire : propositions écrites en lettres (dont la bonne) */
  options?: string[]
  /** comparer : nombre de droite ; montrer en lettres un des deux nombres */
  m?: number
  wordSide?: 'a' | 'b'
  /** ranger : les nombres à mettre dans l'ordre (du plus petit au plus grand) */
  list?: number[]
  /** compose : dizaines et unités données (parfois plus de 9 unités) */
  d?: number
  u?: number
}

export const PART_LABEL: Record<NombrePart, string> = {
  lire: 'Lire : lettres → chiffres',
  ecrire: 'Écrire : chiffres → lettres',
  oral: "À l'oral : écouter et écrire",
  dizaines: 'Dizaines et unités',
  comparer: 'Comparer (<, >, =)',
}

const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

export const nombreParts = (c: NombresConfig): NombrePart[] => (c.parts?.length ? c.parts : ['lire', 'ecrire', 'oral', 'dizaines', 'comparer'])

/** Un nombre « intéressant » : surtout 2 chiffres, avec les pièges (11-16, 17-19, 70-99, x1). */
function pick(max: number): number {
  const hi = Math.max(20, Math.min(100, max))
  const r = Math.random()
  if (r < 0.15) return rnd(11, 19)
  if (hi >= 71 && r < 0.4) return rnd(70, Math.min(99, hi))
  if (r < 0.5) return Math.min(hi, rnd(2, Math.floor(hi / 10)) * 10 + 1)
  return rnd(10, hi)
}

/** Erreurs typiques : chiffres inversés, une dizaine de plus ou de moins, une unité d'écart. */
function nearby(n: number, max: number): number[] {
  const t = Math.floor(n / 10), u = n % 10
  const c = [u * 10 + t, n + 10, n - 10, n + 1, n - 1, t * 10 + ((u + 5) % 10)]
  return [...new Set(c.filter(x => x !== n && x >= 0 && x <= Math.max(100, max)))]
}

export function nombresQuestion(part: NombrePart, c: NombresConfig): NombresQuestion {
  const max = c.max || 100
  const n = pick(max)
  if (part === 'ecrire') {
    const others = shuffle(nearby(n, max)).slice(0, 3)
    return { kind: 'nombres', part, n, options: shuffle([n, ...others].map(words)) }
  }
  if (part === 'dizaines') {
    const r = Math.random()
    const m = rnd(11, Math.min(99, max))
    if (r < 0.4) return { kind: 'nombres', part, n: m, variant: 'decompose' }
    if (r < 0.65) return { kind: 'nombres', part, n: m, variant: 'combien' }
    // « 3 dizaines et 14 unités » : une fois sur quatre, plus de 9 unités
    if (Math.random() < 0.25 && m >= 20) {
      const d = Math.floor(m / 10) - 1, u = m % 10 + 10
      return { kind: 'nombres', part, n: m, variant: 'compose', d, u }
    }
    return { kind: 'nombres', part, n: m, variant: 'compose', d: Math.floor(m / 10), u: m % 10 }
  }
  if (part === 'comparer') {
    if (Math.random() < 0.3) {
      const pool = new Set<number>([n])
      for (const x of shuffle(nearby(n, max))) if (pool.size < 4) pool.add(x)
      while (pool.size < 4) pool.add(rnd(1, max))
      return { kind: 'nombres', part, n, variant: 'ranger', list: shuffle([...pool]) }
    }
    const r = Math.random()
    const m = r < 0.12 ? n : r < 0.55 ? shuffle(nearby(n, max))[0] ?? n + 1 : rnd(1, max)
    return { kind: 'nombres', part, n, m, variant: 'symbole', wordSide: Math.random() < 0.3 ? (Math.random() < 0.5 ? 'a' : 'b') : undefined }
  }
  return { kind: 'nombres', part, n }
}

export const symbolOf = (a: number, b: number) => (a < b ? '<' : a > b ? '>' : '=')

/** Ce qu'on attend, en texte (pour l'historique). */
export function nombresExpected(q: NombresQuestion): string {
  if (q.part === 'ecrire') return words(q.n)
  if (q.variant === 'decompose') return `${Math.floor(q.n / 10)} d ${q.n % 10} u`
  if (q.variant === 'combien') return String(Math.floor(q.n / 10))
  if (q.variant === 'ranger') return [...q.list!].sort((a, b) => a - b).join(' < ')
  if (q.variant === 'symbole') return symbolOf(q.n, q.m!)
  return String(q.n)
}

export function nombresKey(q: NombresQuestion): string {
  return 'b' + q.part + (q.variant ?? '') + q.n + '|' + (q.m ?? '') + (q.list?.join(',') ?? '')
}

/** Explication montrée quand c'est réussi. */
export function explainNombres(q: NombresQuestion): string {
  const t = Math.floor(q.n / 10), u = q.n % 10
  if (q.variant === 'symbole') {
    const s = symbolOf(q.n, q.m!)
    return s === '=' ? `${q.n} = ${q.m} : c'est le même nombre.` : `${q.n} ${s} ${q.m} : la pointe montre le plus petit nombre.`
  }
  if (q.variant === 'ranger') return [...q.list!].sort((a, b) => a - b).join(' < ')
  if (q.variant === 'compose' && (q.u ?? 0) > 9) return `${q.d} dizaines et ${q.u} unités : ${q.u} unités = 1 dizaine et ${q.u! - 10} unités. Donc ${q.d! + 1} dizaines et ${q.u! - 10} unités = ${q.n}.`
  if (q.part === 'dizaines') return `${q.n} = ${t} dizaine${t > 1 ? 's' : ''} et ${u} unité${u > 1 ? 's' : ''} (${t * 10} + ${u}).`
  return `${q.n} s'écrit « ${words(q.n)} ».`
}
