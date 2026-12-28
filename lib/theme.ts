import type { Game } from '@/lib/supabase'

/**
 * La couleur et la photo de la tuile d'un jeu, façon écran d'accueil Windows
 * Phone : une couleur d'accent franche, et une photo du thème du jeu teintée
 * dans cette couleur.
 *
 * Photos : Unsplash (licence Unsplash, usage libre), servies par leur CDN.
 * Module pur : importable partout.
 */

/** Couleurs d'accent de Windows Phone. */
export const ACCENTS = {
  cobalt: '#0050EF',
  emeraude: '#008A00',
  orange: '#E8650A',
  pourpre: '#A20025',
  acier: '#647687',
  sarcelle: '#00ABA9',
  mauve: '#76608A',
  magenta: '#D80073',
  cyan: '#1BA1E2',
  ambre: '#F0A30A',
  indigo: '#6A00FF',
} as const

const PHOTOS = {
  /** Court en dur bleu, Melbourne — Denise Jans. */
  dur: 'photo-1786397160806-c71bf6aa4558',
  /** Balle sur gazon — Jeroen Bosch. */
  gazon: 'photo-1533973269412-434f9b15fb05',
  /** Salle de basket, parquet — Fulvio Ambrosanio. */
  parquet: 'photo-1531124042451-f3ba1765072c',
  /** Pièces d'échecs — Tono Graphy. */
  echecs: 'photo-1585038021831-8afd9f9ab27f',
  /** Stade de Rennes, un soir de match — Howard Bouchevereau. */
  stade: 'photo-1679391029864-d46f366a456b',
  /** Plateau de jeu et dés — VD Photography. */
  plateau: 'photo-1642056446459-1f10774273f2',
  /** Couloirs d'une piste d'athlétisme — Sincerely Media. */
  piste: 'photo-1760114852799-159fe9dccfa9',
  /** Couronne — Sarah Penney. */
  couronne: 'photo-1673640525972-3c0dd5e6a933',
  /** Labyrinthe — Imkara Visual. */
  labyrinthe: 'photo-1764250766584-c0259d99908f',
  /** Maillot NBA accroché au mur — Abhay siby Mathew. */
  maillot: 'photo-1710988487547-a3b939a00711',
  /** Montre de sport au poignet — streetsh. */
  montre: 'photo-1773399452188-a42e29543bf2',
  /** Terrain de basket — Patrick Schöpflin. */
  panier: 'photo-1559369064-c4d65141e408',
} as const

export type Theme = {
  accent: string
  photo: string
  position?: string
  /** Éclaircit une photo trop sombre une fois teintée (1.05 par défaut). */
  eclat?: number
  /** Ce qu'on trouve dans le jeu, quand la tuile n'a pas de statut en direct. */
  accroche?: string
}

/** URL redimensionnée par le CDN d'Unsplash (largeur en pixels). */
export function urlPhoto(id: string, largeur: number): string {
  return `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70&w=${largeur}`
}

const REGLES: { test: (j: Pick<Game, 'nom' | 'source_type'>) => boolean; theme: Theme }[] = [
  { test: j => j.source_type === 'gametracker', theme: { accent: ACCENTS.cobalt, photo: PHOTOS.dur, position: '50% 60%' } },
  { test: j => j.source_type === 'optipick', theme: { accent: ACCENTS.emeraude, photo: PHOTOS.gazon, position: '50% 55%' } },
  { test: j => j.source_type === 'ttfl', theme: { accent: ACCENTS.orange, photo: PHOTOS.parquet, position: '50% 40%' } },
  { test: j => /chess|[ée]checs?/i.test(j.nom), theme: { accent: ACCENTS.acier, photo: PHOTOS.echecs } },
  { test: j => j.source_type === 'coros', theme: { accent: ACCENTS.cyan, photo: PHOTOS.montre } },
  { test: j => /mpp|mpg|foot|ligue|\bl1\b|kick/i.test(j.nom), theme: { accent: ACCENTS.pourpre, photo: PHOTOS.stade, eclat: 2 } },
  { test: j => /verdict/i.test(j.nom), theme: { accent: ACCENTS.magenta, photo: PHOTOS.couronne, accroche: 'Le roi de la nuit' } },
  { test: j => /fantasy/i.test(j.nom), theme: { accent: ACCENTS.indigo, photo: PHOTOS.maillot, accroche: 'Mon équipe de la semaine' } },
  { test: j => /zip|puzzle|queens|tango|grille/i.test(j.nom), theme: { accent: ACCENTS.sarcelle, photo: PHOTOS.labyrinthe, accroche: 'Les puzzles du jour' } },
  { test: j => /nba|basket/i.test(j.nom), theme: { accent: ACCENTS.magenta, photo: PHOTOS.panier } },
  { test: j => /laki|hub|ludo|plateau|d[ée]s/i.test(j.nom), theme: { accent: ACCENTS.mauve, photo: PHOTOS.plateau } },
  { test: j => /coros|course|running|run\b|strava|garmin/i.test(j.nom), theme: { accent: ACCENTS.cyan, photo: PHOTOS.piste } },
]

export function themeDe(jeu: Pick<Game, 'nom' | 'source_type' | 'couleur'>): Theme {
  const regle = REGLES.find(r => r.test(jeu))
  if (regle) return regle.theme
  return { accent: jeu.couleur ?? ACCENTS.magenta, photo: PHOTOS.plateau }
}
