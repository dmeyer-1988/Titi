// « Les formes » : carré et rectangle, bords droits et courbes, les intrus (convexe, angle droit…).
// Chaque forme est un contour : des sommets reliés par des bords droits ou courbes (arcs de cercle).
import type { FormePart, FormesConfig } from './types'

type P = [number, number]

/** Forme de la bibliothèque, en coordonnées libres. bulge[i] = flèche du bord i (sommet i → i+1), 0 = droit, > 0 bombé vers l'extérieur, < 0 creusé. */
interface ShapeDef { id: string; pts: P[]; bulge?: number[]; ellipse?: [number, number] }

/** Une forme prête à dessiner (dans un carré de 100 × 100). */
export interface Forme {
  id: string
  /** contour complet (pour le remplissage) */
  d: string
  /** chaque bord séparément, pour les montrer en couleur */
  edges: { d: string; curved: boolean }[]
  /** marques d'angle droit (petits carrés) */
  rights: string[]
  /** petits traits sur les côtés de même longueur (carré, rectangle) */
  ticks: string[]
  straight: number
  curved: number
  /** nombre de côtés si tous les bords sont droits, sinon 0 */
  sides: number
  convex: boolean
  rightAngle: boolean
  /** carré, rectangle (pas carré) ou autre */
  quad: 'carre' | 'rectangle' | 'autre'
}

export type CritId = 'convexe' | 'creux' | 'angle' | 'sansAngle' | 'droits' | 'courbe' | 'quatre' | 'trois'
export const CRITERIA: Record<CritId, { text: string; test: (f: Forme) => boolean }> = {
  convexe: { text: 'Elles sont toutes convexes.', test: f => f.convex },
  creux: { text: 'Elles ont toutes un creux : elles ne sont pas convexes.', test: f => !f.convex },
  angle: { text: 'Elles ont toutes au moins un angle droit.', test: f => f.rightAngle },
  sansAngle: { text: "Aucune n'a d'angle droit.", test: f => !f.rightAngle },
  droits: { text: "Elles n'ont que des bords droits.", test: f => f.curved === 0 },
  courbe: { text: 'Elles ont toutes au moins un bord courbe.', test: f => f.curved > 0 },
  quatre: { text: 'Elles ont toutes 4 côtés.', test: f => f.sides === 4 },
  trois: { text: 'Elles ont toutes 3 côtés (ce sont des triangles).', test: f => f.sides === 3 },
}
const OPPOSITE: Partial<Record<CritId, CritId>> = { convexe: 'creux', creux: 'convexe', angle: 'sansAngle', sansAngle: 'angle', droits: 'courbe', courbe: 'droits' }

export interface FormesQuestion {
  kind: 'formes'
  part: FormePart
  /** carre / bords « compter » : une seule forme ; sinon une collection */
  variant: 'classer' | 'touche-carres' | 'compter' | 'trier' | 'intrus'
  shapes: Forme[]
  /** compter : « droits » ou « courbes » */
  count?: 'droits' | 'courbes'
  /** trier : on touche celles qui ont au moins un bord courbe, ou celles qui n'ont que des bords droits */
  trier?: 'courbe' | 'droits'
  /** intrus : indice de l'intrus, critère juste et critères proposés */
  intrus?: number
  crit?: CritId
  options?: CritId[]
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a)
const rndi = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}
const pickOne = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]

function regular(n: number, start = Math.PI / 2): P[] {
  return Array.from({ length: n }, (_, i) => { const t = start + (i * 2 * Math.PI) / n; return [Math.cos(t), Math.sin(t)] as P })
}
function star(n: number, inner: number): P[] {
  return Array.from({ length: n * 2 }, (_, i) => { const t = Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? inner : 1; return [r * Math.cos(t), r * Math.sin(t)] as P })
}

// ---------- La bibliothèque ----------
const LIB: Record<string, () => ShapeDef> = {
  carre: () => ({ id: 'carre', pts: [[0, 0], [1, 0], [1, 1], [0, 1]] }),
  rectangle: () => { const w = rnd(1.55, 2.3); return { id: 'rectangle', pts: [[0, 0], [w, 0], [w, 1], [0, 1]] } },
  losange: () => { const a = rnd(55, 68) * Math.PI / 180; return { id: 'losange', pts: [[0, 0], [1, 0], [1 + Math.cos(a), Math.sin(a)], [Math.cos(a), Math.sin(a)]] } },
  parallelogramme: () => ({ id: 'parallelogramme', pts: [[0, 0], [1.6, 0], [2.15, 0.9], [0.55, 0.9]] }),
  trapeze: () => ({ id: 'trapeze', pts: [[0, 0], [2, 0], [1.5, 1], [0.5, 1]] }),
  trapezeRect: () => ({ id: 'trapezeRect', pts: [[0, 0], [2, 0], [1.3, 1], [0, 1]] }),
  quadrilatere: () => ({ id: 'quadrilatere', pts: [[0, 0], [1.8, 0.25], [1.1, 1.2], [0.45, 1.15]] }),
  cerfVolant: () => ({ id: 'cerfVolant', pts: [[0, 0], [0.55, 0.75], [0, 1.6], [-0.55, 0.75]] }),
  triangleRect: () => ({ id: 'triangleRect', pts: [[0, 0], [rnd(1.3, 1.8), 0], [0, 1.1]] }),
  triangleEq: () => ({ id: 'triangleEq', pts: [[0, 0], [1, 0], [0.5, Math.sqrt(3) / 2]] }),
  triangle: () => ({ id: 'triangle', pts: [[0, 0], [1.7, 0], [0.45, 1]] }),
  pentagone: () => ({ id: 'pentagone', pts: regular(5) }),
  hexagone: () => ({ id: 'hexagone', pts: regular(6, 0) }),
  octogone: () => ({ id: 'octogone', pts: regular(8, Math.PI / 8) }),
  maison: () => ({ id: 'maison', pts: [[0, 0], [1, 0], [1, 1], [0.5, 1.7], [0, 1]] }),
  // non convexes
  etoile: () => ({ id: 'etoile', pts: star(5, 0.45) }),
  etoile4: () => ({ id: 'etoile4', pts: star(4, 0.42) }),
  fleche: () => ({ id: 'fleche', pts: [[0, 0.3], [1, 0.3], [1, 0], [1.8, 0.5], [1, 1], [1, 0.7], [0, 0.7]] }),
  L: () => ({ id: 'L', pts: [[0, 0], [1.2, 0], [1.2, 0.5], [0.5, 0.5], [0.5, 1.4], [0, 1.4]] }),
  T: () => ({ id: 'T', pts: [[0.4, 0], [0.9, 0], [0.9, 0.9], [1.3, 0.9], [1.3, 1.3], [0, 1.3], [0, 0.9], [0.4, 0.9]] }),
  croix: () => ({ id: 'croix', pts: [[0.35, 0], [0.75, 0], [0.75, 0.35], [1.1, 0.35], [1.1, 0.75], [0.75, 0.75], [0.75, 1.1], [0.35, 1.1], [0.35, 0.75], [0, 0.75], [0, 0.35], [0.35, 0.35]] }),
  chevron: () => ({ id: 'chevron', pts: [[0, 0], [0.7, 0.45], [1.4, 0], [1.4, 0.5], [0.7, 1.05], [0, 0.5]] }),
  pointe: () => ({ id: 'pointe', pts: [[0, 0], [0.65, 0.45], [1.3, 0], [0.65, 1.35]] }),
  champignon: () => ({ id: 'champignon', pts: [[0.15, 0], [0.9, 0], [0.7, 0.5], [1.25, 0.6], [0.95, 1.2], [0.1, 1.2], [-0.2, 0.6], [0.35, 0.5]] }),
  // bords courbes
  cercle: () => ({ id: 'cercle', pts: [], ellipse: [1, 1] }),
  ovale: () => ({ id: 'ovale', pts: [], ellipse: [1.5, 0.95] }),
  demiCercle: () => ({ id: 'demiCercle', pts: [[0, 0], [2, 0]], bulge: [0, 1] }),
  quartCercle: () => ({ id: 'quartCercle', pts: [[0, 0], [1, 0], [0, 1]], bulge: [0, 1 - Math.SQRT1_2, 0] }),
  porte: () => ({ id: 'porte', pts: [[0, 0], [1, 0], [1, 1.1], [0, 1.1]], bulge: [0, 0, 0.5, 0] }),
  stade: () => ({ id: 'stade', pts: [[0, 0], [1.4, 0], [1.4, 0.8], [0, 0.8]], bulge: [0, 0.4, 0, 0.4] }),
  lentille: () => ({ id: 'lentille', pts: [[0, 0], [1.6, 0]], bulge: [0.38, 0.38] }),
  triangleBombe: () => ({ id: 'triangleBombe', pts: [[0, 0], [1.4, 0], [0.7, 1.2]], bulge: [0.3, 0, 0] }),
  vague: () => ({ id: 'vague', pts: [[0, 0], [1.6, 0], [1.6, 1], [0, 1]], bulge: [0, 0, 0.3, 0] }),
  lune: () => ({ id: 'lune', pts: [[0, 0], [1.3, 0], [1.3, 1.3], [0, 1.3]], bulge: [0, -0.28, 0, 0] }),
}

const POLY_CONVEX = ['carre', 'rectangle', 'losange', 'parallelogramme', 'trapeze', 'trapezeRect', 'quadrilatere', 'cerfVolant', 'triangleRect', 'triangleEq', 'triangle', 'pentagone', 'hexagone', 'octogone', 'maison']
const POLY_CONCAVE = ['etoile', 'etoile4', 'fleche', 'L', 'T', 'croix', 'chevron', 'pointe', 'champignon']
const CURVED = ['cercle', 'ovale', 'demiCercle', 'quartCercle', 'porte', 'stade', 'lentille', 'triangleBombe', 'vague', 'lune']
const QUAD_AUTRE = ['losange', 'parallelogramme', 'trapeze', 'trapezeRect', 'quadrilatere', 'cerfVolant']

// ---------- Géométrie ----------
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]]
const len = (a: P) => Math.hypot(a[0], a[1])

/** Les points d'un arc de P à Q, de flèche s (> 0 : vers n). */
function arc(p: P, q: P, s: number, n: P, steps = 18): P[] {
  const c = len(sub(q, p)), a = Math.abs(s)
  const r = (c * c / 4 + a * a) / (2 * a)
  const mid: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const dir = s > 0 ? 1 : -1
  const m: P = [mid[0] + n[0] * a * dir, mid[1] + n[1] * a * dir]
  const ctr: P = [m[0] - n[0] * r * dir, m[1] - n[1] * r * dir]
  const ang = (x: P) => Math.atan2(x[1] - ctr[1], x[0] - ctr[0])
  const wrap = (t: number) => { while (t <= -Math.PI) t += 2 * Math.PI; while (t > Math.PI) t -= 2 * Math.PI; return t }
  const tp = ang(p), half = wrap(ang(m) - tp)
  const total = half * 2
  return Array.from({ length: steps + 1 }, (_, i) => { const t = tp + (total * i) / steps; return [ctr[0] + r * Math.cos(t), ctr[1] + r * Math.sin(t)] as P })
}

function area(pts: P[]) {
  let a = 0
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1] }
  return a / 2
}

const path = (pts: P[], close = false) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + (close ? ' Z' : '')

/** Place la forme (tournée, mise à l'échelle) dans un carré de 100 × 100, et calcule ses propriétés. */
export function build(def: ShapeDef, rot = 0, scale = 1): Forme {
  const cos = Math.cos(rot), sin = Math.sin(rot)
  const R = (p: P): P => [p[0] * cos - p[1] * sin, p[0] * sin + p[1] * cos]
  // contour en coordonnées libres
  let edgesRaw: { pts: P[]; curved: boolean }[] = []
  if (def.ellipse) {
    const [rx, ry] = def.ellipse
    const e = Array.from({ length: 65 }, (_, i) => { const t = (i * 2 * Math.PI) / 64; return [rx * Math.cos(t), ry * Math.sin(t)] as P })
    edgesRaw = [{ pts: e, curved: true }]
  } else {
    const pts = def.pts, n = pts.length
    const orient = area(pts) >= 0 ? 1 : -1
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n], s = def.bulge?.[i] ?? 0
      if (!s) { edgesRaw.push({ pts: [p, q], curved: false }); continue }
      const d = sub(q, p), l = len(d)
      // normale vers l'extérieur
      const nrm: P = orient > 0 ? [d[1] / l, -d[0] / l] : [-d[1] / l, d[0] / l]
      edgesRaw.push({ pts: arc(p, q, s, nrm), curved: true })
    }
  }
  edgesRaw = edgesRaw.map(e => ({ ...e, pts: e.pts.map(R) }))
  // y vers le bas pour l'écran
  edgesRaw = edgesRaw.map(e => ({ ...e, pts: e.pts.map(p => [p[0], -p[1]] as P) }))
  const all = edgesRaw.flatMap(e => e.pts)
  const xs = all.map(p => p[0]), ys = all.map(p => p[1])
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys)
  const k = (84 * scale) / Math.max(maxX - minX, maxY - minY)
  const ox = 50 - ((minX + maxX) / 2) * k, oy = 50 - ((minY + maxY) / 2) * k
  const T = (p: P): P => [p[0] * k + ox, p[1] * k + oy]
  const edges = edgesRaw.map(e => ({ pts: e.pts.map(T), curved: e.curved }))

  // contour complet : on enchaîne les bords sans répéter les sommets
  const outline: P[] = []
  for (const e of edges) outline.push(...(outline.length ? e.pts.slice(1) : e.pts))
  if (outline.length > 1 && len(sub(outline[0], outline[outline.length - 1])) < 0.01) outline.pop()

  // convexe : tous les virages dans le même sens
  let pos = 0, neg = 0
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length], c = outline[(i + 2) % outline.length]
    const u = sub(b, a), v = sub(c, b)
    const lu = len(u), lv = len(v)
    if (lu < 1e-6 || lv < 1e-6) continue
    const cr = (u[0] * v[1] - u[1] * v[0]) / (lu * lv)
    if (cr > 0.02) pos++
    else if (cr < -0.02) neg++
  }
  const convex = pos === 0 || neg === 0

  // angles droits : entre deux bords droits seulement
  const rights: string[] = []
  const straightEdges = edges.filter(e => !e.curved).length
  if (!def.ellipse) {
    const n = edges.length
    for (let i = 0; i < n; i++) {
      const e1 = edges[(i - 1 + n) % n], e2 = edges[i]
      if (e1.curved || e2.curved || n < 3) continue
      const v = e2.pts[0]
      const a = sub(e1.pts[0], v), b = sub(e2.pts[1], v)
      const cosA = (a[0] * b[0] + a[1] * b[1]) / (len(a) * len(b))
      if (Math.abs(cosA) < 0.02) {
        const m = 7, ua: P = [a[0] / len(a) * m, a[1] / len(a) * m], ub: P = [b[0] / len(b) * m, b[1] / len(b) * m]
        rights.push(`M${(v[0] + ua[0]).toFixed(1)} ${(v[1] + ua[1]).toFixed(1)} L${(v[0] + ua[0] + ub[0]).toFixed(1)} ${(v[1] + ua[1] + ub[1]).toFixed(1)} L${(v[0] + ub[0]).toFixed(1)} ${(v[1] + ub[1]).toFixed(1)}`)
      }
    }
  }
  const sides = straightEdges === edges.length && !def.ellipse ? edges.length : 0
  let quad: Forme['quad'] = 'autre'
  const ticks: string[] = []
  if (sides === 4 && rights.length === 4) {
    const L = edges.map(e => len(sub(e.pts[1], e.pts[0])))
    quad = Math.abs(L[0] - L[1]) / Math.max(L[0], L[1]) < 0.02 ? 'carre' : 'rectangle'
    edges.forEach((e, i) => {
      const [p, q] = e.pts, mid: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      const d = sub(q, p), l = len(d), nrm: P = [-d[1] / l * 4, d[0] / l * 4], t: P = [d[0] / l * 2.5, d[1] / l * 2.5]
      const count = quad === 'carre' ? 1 : (L[i] >= Math.max(...L) - 0.5 ? 2 : 1)
      for (let j = 0; j < count; j++) {
        const off = (j - (count - 1) / 2) * 2
        const c: P = [mid[0] + t[0] * off, mid[1] + t[1] * off]
        ticks.push(`M${(c[0] - nrm[0]).toFixed(1)} ${(c[1] - nrm[1]).toFixed(1)} L${(c[0] + nrm[0]).toFixed(1)} ${(c[1] + nrm[1]).toFixed(1)}`)
      }
    })
  }
  return {
    id: def.id,
    d: path(outline, true),
    edges: edges.map(e => ({ d: path(e.pts), curved: e.curved })),
    rights, ticks,
    straight: straightEdges,
    curved: edges.length - straightEdges,
    sides, convex,
    rightAngle: rights.length > 0,
    quad,
  }
}

/** Une forme de la bibliothèque, tournée au hasard. */
export function forme(id: string, opts: { rot?: number; scale?: number } = {}): Forme {
  const rot = opts.rot ?? rnd(0, Math.PI * 2)
  return build(LIB[id](), rot, opts.scale ?? rnd(0.78, 1))
}
export const LIBRARY_IDS = Object.keys(LIB)

// ---------- Questions ----------
export const formeParts = (c: FormesConfig): FormePart[] => (c.jeux?.length ? c.jeux : ['carre', 'bords', 'intrus'])

export const FORME_LABEL: Record<FormePart, string> = {
  carre: 'Carré et rectangle',
  bords: 'Bords droits et courbes',
  intrus: 'Les intrus',
}

function carreQuestion(): FormesQuestion {
  if (Math.random() < 0.6) {
    const r = Math.random()
    // un carré posé sur la pointe ressemble à un losange : c'est le piège à travailler
    const id = r < 0.36 ? 'carre' : r < 0.68 ? 'rectangle' : pickOne(QUAD_AUTRE)
    const rot = id === 'carre' && Math.random() < 0.4 ? Math.PI / 4 : id === 'losange' && Math.random() < 0.5 ? Math.PI / 2 - 0.55 : undefined
    return { kind: 'formes', part: 'carre', variant: 'classer', shapes: [forme(id, { rot, scale: 0.9 })] }
  }
  const nSq = rndi(2, 3)
  const ids = [...Array(nSq).fill('carre'), 'rectangle', 'rectangle', 'losange', pickOne(['parallelogramme', 'trapeze', 'cerfVolant', 'quadrilatere'])].slice(0, 6)
  return { kind: 'formes', part: 'carre', variant: 'touche-carres', shapes: shuffle(ids).map(id => forme(id, { rot: id === 'carre' && Math.random() < 0.4 ? Math.PI / 4 : undefined })) }
}

function bordsQuestion(): FormesQuestion {
  if (Math.random() < 0.55) {
    const id = Math.random() < 0.7 ? pickOne(CURVED) : pickOne([...POLY_CONVEX, ...POLY_CONCAVE])
    const f = forme(id, { scale: 0.9 })
    const count: 'droits' | 'courbes' = f.straight === 0 ? 'courbes' : f.curved === 0 ? 'droits' : Math.random() < 0.5 ? 'droits' : 'courbes'
    return { kind: 'formes', part: 'bords', variant: 'compter', shapes: [f], count }
  }
  const nCurved = rndi(2, 4)
  const ids = [...shuffle([...CURVED]).slice(0, nCurved), ...shuffle([...POLY_CONVEX, ...POLY_CONCAVE]).slice(0, 6 - nCurved)]
  return { kind: 'formes', part: 'bords', variant: 'trier', shapes: shuffle(ids).map(id => forme(id)), trier: Math.random() < 0.5 ? 'courbe' : 'droits' }
}

const POOL_FOR: Record<CritId, { yes: string[]; no: string[] }> = {
  convexe: { yes: POLY_CONVEX, no: POLY_CONCAVE },
  creux: { yes: POLY_CONCAVE, no: POLY_CONVEX },
  angle: { yes: ['carre', 'rectangle', 'trapezeRect', 'triangleRect', 'maison', 'L', 'T', 'croix', 'fleche'], no: ['losange', 'parallelogramme', 'trapeze', 'quadrilatere', 'cerfVolant', 'triangleEq', 'triangle', 'pentagone', 'hexagone', 'octogone', 'etoile', 'chevron', 'pointe'] },
  sansAngle: { yes: ['losange', 'parallelogramme', 'trapeze', 'quadrilatere', 'cerfVolant', 'triangleEq', 'triangle', 'pentagone', 'hexagone', 'octogone', 'etoile', 'chevron', 'pointe'], no: ['carre', 'rectangle', 'trapezeRect', 'triangleRect', 'maison', 'L', 'croix'] },
  droits: { yes: [...POLY_CONVEX, ...POLY_CONCAVE], no: CURVED },
  courbe: { yes: CURVED, no: [...POLY_CONVEX, ...POLY_CONCAVE] },
  quatre: { yes: ['carre', 'rectangle', 'losange', 'parallelogramme', 'trapeze', 'trapezeRect', 'quadrilatere', 'cerfVolant', 'pointe'], no: ['triangleRect', 'triangleEq', 'triangle', 'pentagone', 'hexagone', 'maison', 'etoile', 'L'] },
  trois: { yes: ['triangleRect', 'triangleEq', 'triangle'], no: ['carre', 'rectangle', 'losange', 'trapeze', 'pentagone', 'hexagone'] },
}

/** Un autre intrus possible ? (un critère qui met une seule forme à part, autre que le bon) */
function ambiguous(shapes: Forme[], crit: CritId): boolean {
  for (const k of Object.keys(CRITERIA) as CritId[]) {
    if (k === crit || OPPOSITE[crit] === k) continue
    const yes = shapes.filter(CRITERIA[k].test).length
    if (yes === 1 || yes === shapes.length - 1) return true
  }
  return false
}

export function intrusQuestion(crit?: CritId): FormesQuestion {
  const crits: CritId[] = ['convexe', 'convexe', 'angle', 'angle', 'droits', 'courbe', 'sansAngle', 'quatre', 'creux']
  for (let guard = 0; guard < 400; guard++) {
    const c = crit ?? pickOne(crits)
    const pool = POOL_FOR[c]
    const n = 5
    const ids = shuffle([...pool.yes]).slice(0, n - 1)
    if (ids.length < n - 1) continue
    const odd = pickOne(pool.no)
    const shapes = [...ids, odd].map(id => forme(id))
    if (!shapes.slice(0, n - 1).every(CRITERIA[c].test) || CRITERIA[c].test(shapes[n - 1])) continue
    if (ambiguous(shapes, c)) continue
    const order = shuffle(Array.from({ length: n }, (_, i) => i))
    const sh = order.map(i => shapes[i])
    const intrus = order.indexOf(n - 1)
    const group = sh.filter((_, i) => i !== intrus)
    // critères faux pour ce groupe (au moins une forme du groupe ne le respecte pas)
    const wrong = shuffle((Object.keys(CRITERIA) as CritId[]).filter(k => k !== c && !group.every(CRITERIA[k].test)))
    return { kind: 'formes', part: 'intrus', variant: 'intrus', shapes: sh, intrus, crit: c, options: shuffle([c, ...wrong.slice(0, 2)]) }
  }
  // repli : convexe, sans contrôle
  const shapes = [...['carre', 'triangle', 'hexagone', 'trapeze'].map(id => forme(id)), forme('etoile')]
  return { kind: 'formes', part: 'intrus', variant: 'intrus', shapes, intrus: 4, crit: 'convexe', options: ['convexe', 'angle', 'courbe'] }
}

export function formesQuestion(part: FormePart): FormesQuestion {
  if (part === 'carre') return carreQuestion()
  if (part === 'bords') return bordsQuestion()
  return intrusQuestion()
}

/** Les formes à toucher (variantes « collection »). */
export function formesTargets(q: FormesQuestion): number[] {
  if (q.variant === 'touche-carres') return q.shapes.map((f, i) => (f.quad === 'carre' ? i : -1)).filter(i => i >= 0)
  if (q.variant === 'trier') return q.shapes.map((f, i) => ((q.trier === 'courbe' ? f.curved > 0 : f.curved === 0) ? i : -1)).filter(i => i >= 0)
  if (q.variant === 'intrus') return [q.intrus!]
  return []
}

export const QUAD_NAME = { carre: 'un carré', rectangle: 'un rectangle', autre: "ni l'un ni l'autre" } as const

export function explainFormes(q: FormesQuestion): string {
  const f = q.shapes[0]
  if (q.variant === 'classer') {
    if (f.quad === 'carre') return 'Un carré : 4 côtés de la même longueur et 4 angles droits.'
    if (f.quad === 'rectangle') return 'Un rectangle : 4 angles droits, 2 grands côtés et 2 petits côtés.'
    return f.rightAngle ? "Pas 4 angles droits : ce n'est ni un carré, ni un rectangle." : "Il n'a pas d'angle droit : ce n'est ni un carré, ni un rectangle."
  }
  if (q.variant === 'touche-carres') return 'Les carrés ont 4 côtés pareils et 4 angles droits, même posés sur la pointe.'
  if (q.variant === 'compter') return `${f.straight} bord${f.straight > 1 ? 's' : ''} droit${f.straight > 1 ? 's' : ''} et ${f.curved} bord${f.curved > 1 ? 's' : ''} courbe${f.curved > 1 ? 's' : ''}.`
  if (q.variant === 'trier') return q.trier === 'courbe' ? 'Un bord courbe est arrondi, comme un bout de cercle.' : 'Bords droits seulement : on pourrait tous les tracer à la règle.'
  return `Critère : ${CRITERIA[q.crit!].text}`
}

export function formesKey(q: FormesQuestion): string {
  return 'f' + q.variant + q.shapes.map(s => s.id).join(',') + (q.count ?? '') + (q.trier ?? '')
}
