/**
 * Petits outils partagés par les cartes tennis (Opti-Pick, Pick + Bracket).
 * Module pur.
 */

const TOURS: Record<string, string> = {
  R128: '64es',
  R64: '32es',
  R32: '16es',
  R16: '8es',
  QF: 'quarts',
  SF: 'demies',
  F: 'finale',
  J1: 'journée 1',
  J2: 'journée 2',
  J3: 'journée 3',
}

/** « R64 » → « 32es », « F » → « finale ». */
export function libelleTour(round: string): string {
  return TOURS[round] ?? round
}

/** 2 picks par tour (un par moitié de tableau), 1 seul en demie et en finale. */
export function picksAttendus(round: string): number {
  return round === 'SF' || round === 'F' ? 1 : 2
}

/**
 * « Paris 2026 » → « Paris », « ATP Masters 1000 Bercy » → « Bercy »,
 * « Vieil ATP 250 Lyon » → « Lyon ».
 */
export function nomCourt(nom: string): string {
  const net = nom
    .replace(/\b(19|20)\d{2}\b/g, '')
    .replace(/^\s*(vieil\s+)?(atp|wta)\s+(masters\s+)?(\d{3,4}\s+)?/i, '')
    .trim()
  return net || nom
}

/** Origine d'une URL (« https://site.app »), ou null si l'URL est invalide. */
export function origine(url: string): string | null {
  try {
    return new URL(url).origin
  } catch {
    return null
  }
}

export type MatchTennis = { round: string; half: string | null; status: string; player1_id: string | null; player2_id: string | null }
export type PickTennis = { round: string; half: string | null; player_id: string }
export type ReservationTennis = { round: string; half: string | null }

export type TourAPicker = {
  tour: string
  /** Picks possibles sur ce tour (un côté dont tous les joueurs sont déjà pris ne compte pas). */
  attendus: number
  poses: number
  /** Manquants, mais déjà réservés dans le plan. */
  reserves: number
  /** Les joueurs du tour sont connus : une réservation peut être validée. */
  constitue: boolean
}

/**
 * Le tour sur lequel je peux encore agir : le premier qui n'a pas commencé.
 * Un tour commencé est verrouillé : un pick oublié là n'est plus « à faire »,
 * et le tour suivant est ouvert dès ce moment-là, même si tous les matchs du
 * tour en cours ne sont pas finis. null quand la finale a commencé.
 */
export function tourAPicker(rounds: string[], matchs: MatchTennis[], picks: PickTennis[], reservations: ReservationTennis[]): TourAPicker | null {
  // Un forfait peut être annoncé avant le début du tour : il ne prouve pas qu'il a commencé.
  const commence = (r: string) => matchs.some(m => m.round === r && !['scheduled', 'bye', 'walkover'].includes(m.status))
  const tour = rounds[rounds.findLastIndex(commence) + 1]
  if (!tour) return null

  const cotes = picksAttendus(tour) === 1 ? [null] : ['top', 'bottom']
  const ailleurs = new Set(picks.filter(p => p.round !== tour).map(p => p.player_id))
  let attendus = 0
  let poses = 0
  let reserves = 0
  for (const cote of cotes) {
    const duCote = matchs.filter(m => m.round === tour && (cote === null || m.half === cote))
    const places = duCote.flatMap(m => (m.status === 'bye' ? [] : [m.player1_id, m.player2_id]))
    const pose = picks.some(p => p.round === tour && (cote === null || p.half === cote))
    const impossible = places.length > 0 && places.every(id => id !== null && ailleurs.has(id))
    if (!pose && impossible) continue
    attendus++
    if (pose) poses++
    else if (reservations.some(r => r.round === tour && (cote === null || r.half === cote))) reserves++
  }
  const constitue = matchs.some(m => m.round === tour && (m.player1_id !== null || m.player2_id !== null))
  return { tour, attendus, poses, reserves, constitue }
}
