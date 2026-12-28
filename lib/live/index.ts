import 'server-only'
import { cache } from 'react'
import type { Game } from '@/lib/supabase'
import { chargerCoros } from './coros'
import { chargerDraftL1 } from './draftl1'
import { chargerGameTracker } from './gametracker'
import { chargerOptiPick } from './optipick'
import { chargerTtfl } from './ttfl'
import { SOURCES, estSource, type ResultatLive, type Source } from './types'

/**
 * Interroge la source d'un jeu, avec un délai maximum. Une source lente ou en panne donne une note, jamais une exception :
 * les autres cartes s'affichent quand même.
 */

const DELAI_MS = 7000

function avecDelai<T>(promesse: Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const minuteur = setTimeout(() => reject(new Error('délai dépassé')), DELAI_MS)
    promesse.then(
      v => {
        clearTimeout(minuteur)
        resolve(v)
      },
      e => {
        clearTimeout(minuteur)
        reject(e)
      },
    )
  })
}

function lire(source: Source, jeu: Game, now: Date): Promise<ResultatLive> {
  switch (source) {
    case 'gametracker':
      return chargerGameTracker(now)
    case 'optipick':
      return chargerOptiPick(now, jeu.url)
    case 'ttfl':
      return chargerTtfl(now, jeu.url)
    case 'draftl1':
      return chargerDraftL1(now)
    case 'coros':
      return chargerCoros(now)
  }
}

/**
 * Le statut d'un jeu, ou null s'il n'a pas de source. Mis en cache le temps
 * d'un affichage : la tuile et la phrase du haut partagent la même lecture.
 */
export const chargerLive = cache(async (jeu: Game, now: Date): Promise<ResultatLive | null> => {
  if (!estSource(jeu.source_type)) return null
  const source = jeu.source_type
  try {
    return await avecDelai(lire(source, jeu, now))
  } catch (err) {
    console.error(`Source ${source} :`, err)
    return { live: null, note: `${SOURCES[source]} : pas de réponse.` }
  }
})
