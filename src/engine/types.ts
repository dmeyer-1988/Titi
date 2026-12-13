// Types partagés entre le moteur, la base et les écrans.



/** Matières affichées sur l'accueil. La matière d'un exercice découle de son type (voir registry.ts). */
export type Subject = 'maths' | 'francais' | 'geo' | 'sciences'

/** "Entoure la collection de N balles" et "Combien de balles ?" */
export interface CollectionConfig {
  min: number
  max: number
  /** true = seulement des dizaines entières (10, 20, 30…) */
  onlyTens: boolean
  questions: number
}

/** "Complète la suite" : 30, 40, __, 60 */
export interface SuiteConfig {
  min: number
  max: number
  step: number
  length: number
  blanks: number
  direction: 'up' | 'down' | 'both'
  /** consigne donnée seulement à l'oral : « compte de 1 en 1 de 47 à 53 », toutes les cases sont vides */
  oral?: boolean
  /** jeu inclus dans la « Révision du test » */
  revision?: boolean
  questions: number
}

/** "Les nombres manquants" : tableau d'addition à compléter. */
export interface TableConfig {
  /** plus petit et plus grand nombre dans les en-têtes */
  min: number
  max: number
  /** 3 × 3 ou 4 × 4 */
  size: number
  /** 'sommes' = en-têtes donnés, toutes les sommes à trouver ;
   *  'mixte' = quelques sommes données, des en-têtes à retrouver */
  mode: 'sommes' | 'mixte'
  /** nombre de tableaux par partie */
  questions: number
}

/** Alphabet : ordre des lettres, voyelles, ranger des mots. */
export type AlphaSkill = 'suite' | 'position' | 'voyelles' | 'ranger'
export interface AlphabetConfig {
  skills: AlphaSkill[]
  /** nombre de mots à ranger (3 ou 4) */
  words: number
  capitals: boolean
  questions: number
}

export const SKILL_LABEL: Record<AlphaSkill, string> = {
  suite: 'La lettre qui manque',
  position: 'Avant, après, entre',
  voyelles: 'Les voyelles',
  ranger: 'Ranger des mots',
}

/** Le son [on] : choisir « on » ou « om ». */
export interface SonConfig {
  /** mots sur lesquels insister : présents à chaque partie */
  focus: string[]
  /** compléter avec d'autres mots de la banque */
  extra: boolean
  /** afficher la règle au début de la partie */
  showRule: boolean
  questions: number
}

/** Additions / soustractions « +n » ou « −n » (n de 0 à 10). */
export interface CalculConfig {
  op: '+' | '-' | 'mix'
  /** les n possibles : 0 à 10 */
  steps: number[]
  /** taille du grand nombre : 1 (0-9), 2 (10-99) ou 3 chiffres (100-999) */
  digits: 1 | 2 | 3
  /** ce que l'enfant cherche */
  find: 'resultat' | 'manquant' | 'mix'
  /** « Calculer efficacement » : amis de 10, doubles, +9, +10… (remplace op/steps/digits) */
  astuces?: boolean
  /** « Calculs jusqu'à 20 » : tous les nombres du calcul (et le résultat) restent ≤ limite (remplace steps/digits) */
  limite?: number
  revision?: boolean
  questions: number
}

/** Situer un objet sur les nœuds d'un quadrillage (colonnes A, B, C… et lignes 1, 2, 3…). */
export type NoeudSkill = 'lire' | 'placer' | 'bouger'
export interface NoeudsConfig {
  /** nombre de colonnes et de lignes (4 à 6) */
  size: number
  skills: NoeudSkill[]
  revision?: boolean
  questions: number
}

/** Ajustements d'essais successifs : construire des tours de cubes qui respectent deux conditions. */
export interface ChateauxConfig {
  /** nombre de tours : 2 ou 3 */
  towers: 2 | 3
  /** nombre total de cubes le plus grand */
  maxTotal: number
  revision?: boolean
  questions: number
}

/** Le château mystère : 36 cartes, l'enfant ajuste un critère à la fois. */
export interface MystereConfig {
  /** la loutre explique ce que veut dire le score (monte, baisse, pareil) */
  aide: boolean
  /** refuser les essais où plus d'un critère change */
  strict: boolean
  revision?: boolean
  questions: number
}

/** Comparer deux récipients en versant l'un dans l'autre. */
export interface CapaciteConfig {
  /** 'verser' = l'enfant verse lui-même ; 'lire' = on montre le résultat ; 'mix' */
  compare: 'verser' | 'lire' | 'mix'
  revision?: boolean
  questions: number
}

/** « Fais des paquets de 10 » : entourer 10 balles au doigt, puis ajouter des balles seules. */
export interface PaquetsConfig {
  min: number
  max: number
  /** true = plus de balles que nécessaire : il faut s'arrêter au bon nombre */
  extra: boolean
  questions: number
}

/** « Mes mots de dictée » : la liste de la semaine. */
export type DicteeMode = 'ecrire' | 'memo' | 'son' | 'fin'
export interface DicteeConfig {
  /** un mot ou une phrase par ligne ; « fin | un fil très fin » = le mot, puis la phrase dite pour l'aider */
  list: string[]
  modes: DicteeMode[]
  /** écrire sur l'ardoise (stylet ou doigt) plutôt qu'au clavier ; l'enfant peut changer pendant le jeu */
  ardoise?: boolean
  revision?: boolean
  questions: number
}

/** Géographie : reconnaître les drapeaux. */
export interface DrapeauxConfig {
  /** 'facile' = une quarantaine de pays connus ; 'europe' ; 'monde' = tous les pays */
  niveau: 'facile' | 'europe' | 'monde'
  /** 'nom' = on voit le drapeau, on choisit le pays ; 'drapeau' = l'inverse */
  sens: 'nom' | 'drapeau' | 'mix'
  revision?: boolean
  questions: number
}

/** Géographie : les continents sur la carte du monde. */
export interface ContinentsConfig {
  /** 'trouver' = toucher le continent nommé ; 'nommer' = dire le nom du continent coloré */
  jeu: 'trouver' | 'nommer' | 'mix'
  antarctique: boolean
  revision?: boolean
  questions: number
}

/** Géographie : les cantons suisses. */
export interface CantonsConfig {
  region: 'romands' | 'suisse'
  /** 'puzzle' = poser chaque canton à sa place ; 'trouver' = toucher le canton ; 'nommer' = choisir son nom */
  jeu: 'puzzle' | 'trouver' | 'nommer' | 'mix'
  revision?: boolean
  questions: number
}

/** « Les nombres » : lettres ↔ chiffres, à l'oral, dizaines et unités, comparer. */
export type NombrePart = 'lire' | 'ecrire' | 'oral' | 'dizaines' | 'comparer'
export interface NombresConfig {
  parts: NombrePart[]
  /** plus grand nombre (20, 50 ou 100) */
  max: number
  revision?: boolean
  questions: number
}

/** « La balance » : comparer des masses directement (2 balles) ou indirectement (3 ou 4 balles). */
export interface MasseConfig {
  objets: number
  revision?: boolean
  questions: number
}

/** « Les problèmes » : petits problèmes de soustraction. */
export interface ProblemeConfig {
  /** plus grand nombre du problème */
  max: number
  /** l'enfant choisit d'abord le bon calcul (+ ou −) */
  choisir: boolean
  revision?: boolean
  questions: number
}

/** « Les formes » : carré et rectangle, bords droits et courbes, les intrus. */
export type FormePart = 'carre' | 'bords' | 'intrus'
export interface FormesConfig {
  jeux: FormePart[]
  revision?: boolean
  questions: number
}

/** « Les sens » : la vue, l'odorat, l'ouïe. */
export type SensPart = 'organes' | 'oeil' | 'roleOeil' | 'illusion' | 'nez' | 'oreille' | 'os' | 'role' | 'sons'
export interface SensConfig {
  themes: SensPart[]
  /** écrire le nom des parties au clavier (paupière, pupille, tympan…) */
  ecrire: boolean
  revision?: boolean
  questions: number
}

/** Associe chaque type à sa config : avec Exercise, la paire (type, config) est garantie. */
export interface ConfigFor {
  entoure: CollectionConfig
  combien: CollectionConfig
  paquets: PaquetsConfig
  suite: SuiteConfig
  table: TableConfig
  calcul: CalculConfig
  noeuds: NoeudsConfig
  chateaux: ChateauxConfig
  mystere: MystereConfig
  capacite: CapaciteConfig
  nombres: NombresConfig
  masse: MasseConfig
  probleme: ProblemeConfig
  formes: FormesConfig
  sens: SensConfig
  alphabet: AlphabetConfig
  son: SonConfig
  dictee: DicteeConfig
  drapeaux: DrapeauxConfig
  continents: ContinentsConfig
  cantons: CantonsConfig
}

export type ExerciseType = keyof ConfigFor
/** Config sans garantie sur le type (ce qu'on lit dans la base ou dans l'éditeur). */
export type ExerciseConfig = ConfigFor[ExerciseType]

interface ExerciseBase {
  id: string
  title: string
  active: boolean
  position: number
  updated_at?: string
}

/** Exercice dont la config correspond au type. */
export type ExerciseOf<K extends ExerciseType> = ExerciseBase & { type: K; config: ConfigFor[K] }
/** Exercice tel qu'il circule dans l'app : le type dit quelle config s'y trouve. */
export type Exercise = { [K in ExerciseType]: ExerciseOf<K> }[ExerciseType]

export interface Child {
  id: string
  name: string
  mascot_name?: string
  /** année HarmoS (1P–8P) */
  level?: number
}

export interface Attempt {
  id: string
  child_id: string
  exercise_id: string | null
  exercise_type: ExerciseType
  /** compétence de la carte, quand la réponse vient d'un nœud du chemin */
  skill_id?: string | null
  prompt: Record<string, unknown>
  expected: string
  given: string
  correct: boolean
  first_try: boolean
  created_at: string
}

// Libellés, aides et config par défaut : voir le registre src/engine/registry.ts (TYPES).

export const ALPHABET_SEED: Omit<Exercise, 'id'>[] = [
  { type: 'alphabet', title: 'Entraînement au test', config: { skills: ['suite', 'position', 'voyelles', 'ranger'], words: 3, capitals: false, questions: 12 }, active: true, position: 0 },
  { type: 'alphabet', title: "L'ordre des lettres", config: { skills: ['suite', 'position'], words: 3, capitals: false, questions: 10 }, active: true, position: 1 },
  { type: 'alphabet', title: 'Les voyelles', config: { skills: ['voyelles'], words: 3, capitals: false, questions: 6 }, active: true, position: 2 },
  { type: 'alphabet', title: 'Ranger les mots', config: { skills: ['ranger'], words: 3, capitals: false, questions: 8 }, active: true, position: 3 },
]

export const CALCUL_SEED: Omit<Exercise, 'id'>[] = [
  { type: 'calcul', title: 'Additions +0 à +10', config: { op: '+', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], digits: 2, find: 'resultat', questions: 10 }, active: true, position: 0 },
  { type: 'calcul', title: 'Soustractions −0 à −10', config: { op: '-', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], digits: 2, find: 'resultat', questions: 10 }, active: true, position: 1 },
  { type: 'calcul', title: 'Le nombre manquant', config: { op: 'mix', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], digits: 2, find: 'manquant', questions: 10 }, active: true, position: 2 },
]

export const PAQUETS_SEED: Omit<Exercise, 'id'>[] = [
  { type: 'paquets', title: 'Fais des paquets de 10', config: { min: 11, max: 49, extra: true, questions: 5 }, active: true, position: 0 },
  { type: 'paquets', title: 'Compte avec des paquets', config: { min: 11, max: 39, extra: false, questions: 4 }, active: true, position: 1 },
]

/** Test de maths du jeudi 8 octobre (MSN 11-14). */
export const TEST_SEED: Omit<Exercise, 'id'>[] = [
  { type: 'noeuds', title: 'Les nœuds', config: { size: 5, skills: ['lire', 'placer', 'bouger'], revision: true, questions: 8 }, active: true, position: 0 },
  { type: 'suite', title: 'La suite jusqu’à 100', config: { min: 0, max: 100, step: 1, length: 6, blanks: 2, direction: 'both', revision: true, questions: 8 }, active: true, position: 1 },
  { type: 'suite', title: 'Compter de 1 en 1 (à l’oral)', config: { min: 0, max: 100, step: 1, length: 6, blanks: 6, direction: 'up', oral: true, revision: true, questions: 6 }, active: true, position: 2 },
  { type: 'mystere', title: 'Le château mystère', config: { aide: true, strict: true, revision: true, questions: 3 }, active: true, position: 3 },
  { type: 'calcul', title: 'Calculer efficacement', config: { op: '+', steps: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], digits: 2, find: 'resultat', astuces: true, revision: true, questions: 10 }, active: true, position: 4 },
  { type: 'capacite', title: 'Qui contient le plus ?', config: { compare: 'mix', revision: true, questions: 6 }, active: true, position: 5 },
  { type: 'chateaux', title: 'Les tours de cubes', config: { towers: 2, maxTotal: 20, questions: 5 }, active: true, position: 6 },
]

export const SON_SEED: Omit<Exercise, 'id'>[] = [
  { type: 'son', title: 'Le son on / om', config: { focus: ['ombre', 'tomber', 'prénom', 'nom', 'ballon', 'pompon', 'bonbon'], extra: true, showRule: true, questions: 12 }, active: true, position: 0 },
  { type: 'son', title: 'Mes 7 mots on / om', config: { focus: ['ombre', 'tomber', 'prénom', 'nom', 'ballon', 'pompon', 'bonbon'], extra: false, showRule: false, questions: 7 }, active: true, position: 1 },
]

export const SEED_EXERCISES: Omit<Exercise, 'id'>[] = [
  { type: 'entoure', title: 'Les balles — dizaines', config: { min: 10, max: 90, onlyTens: true, questions: 10 }, active: true, position: 0 },
  { type: 'combien', title: 'Combien de balles ?', config: { min: 11, max: 59, onlyTens: false, questions: 10 }, active: true, position: 1 },
  { type: 'suite', title: 'De 10 en 10', config: { min: 10, max: 100, step: 10, length: 6, blanks: 1, direction: 'up', questions: 10 }, active: true, position: 2 },
  { type: 'table', title: 'Les nombres manquants', config: { min: 2, max: 9, size: 4, mode: 'sommes', questions: 2 }, active: true, position: 3 },
  { type: 'table', title: 'Les nombres manquants — défi', config: { min: 2, max: 9, size: 4, mode: 'mixte', questions: 2 }, active: true, position: 4 },
  ...ALPHABET_SEED.map((e, i) => ({ ...e, position: 5 + i })),
  ...SON_SEED.map((e, i) => ({ ...e, position: 9 + i })),
  ...CALCUL_SEED.map((e, i) => ({ ...e, position: 11 + i })),
  ...PAQUETS_SEED.map((e, i) => ({ ...e, position: 14 + i })),
  ...TEST_SEED.map((e, i) => ({ ...e, position: 16 + i })),
]
