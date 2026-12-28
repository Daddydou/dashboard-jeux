import 'server-only'
import { supabase } from '@/lib/supabase'
import { partiesParis } from '@/lib/time'
import type { Rangee, ResultatLive, Ton } from './types'
import {
  libelleTour,
  nomCourt,
  origine,
  picksAttendus,
  tourAPicker,
  type MatchTennis,
  type PickTennis,
  type ReservationTennis,
  type TourAPicker,
} from './tennis'

/**
 * Opti-Pick (l'app tennis) : où en est mon plan de picks sur CHACUN des
 * tournois en cours ou sur le point de commencer. Les tables tn_* sont en
 * lecture publique : clé anon, rien d'autre. Mes picks sont ceux sans
 * participant (Laki et Thomas en ont un).
 *
 * Seuls les tournois importés dans l'app sont visibles ici.
 */

const MAX_TOURNOIS = 8
/** Un tournoi « à venir » compte une semaine avant son début (comme dans l'app tennis). */
const JOURS_AVANT = 7
/** Au-delà de trois semaines, un tournoi pas terminé est un import oublié (même règle que l'app tennis). */
const JOURS_PERIME = 21

const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)

type Tournoi = { id: string; name: string; rounds: string[] | null; start_date: string | null }
type Etat = TourAPicker & { tournoi: Tournoi; posesTotal: number; attendusTotal: number; manque: number; ok: boolean }

const calme = (titre: string): ResultatLive => ({ live: { ton: 'calme', contexte: 'Tennis', titre, lignes: [], echeance: null } })

async function lireEtat(t: Tournoi): Promise<Etat | null> {
  const [matchs, picks, reservations] = await Promise.all([
    // Un tournoi à la fois : jamais plus de 127 matchs, loin de la limite de 1000 lignes.
    supabase.from('tn_matches').select('round, half, status, player1_id, player2_id').eq('tournament_id', t.id),
    supabase.from('tn_picks').select('round, half, player_id').eq('tournament_id', t.id).is('participant_id', null),
    supabase.from('tn_plan_reservations').select('round, half').eq('tournament_id', t.id).is('participant_id', null),
  ])
  if (matchs.error || picks.error) throw new Error('lecture des matchs impossible')
  const rounds = t.rounds ?? []
  const mes = picks.data as PickTennis[]
  // Réservations illisibles : on retombe sur « à préparer », jamais sur « c'est fait ».
  const tour = tourAPicker(rounds, matchs.data as MatchTennis[], mes, (reservations.data ?? []) as ReservationTennis[])
  if (!tour) return null
  const manque = tour.attendus - tour.poses
  return {
    ...tour,
    tournoi: t,
    manque,
    // Tout réservé alors que les joueurs du tour ne sont pas connus : rien de plus à faire pour l'instant.
    ok: manque === 0 || (manque === tour.reserves && !tour.constitue),
    posesTotal: mes.length,
    attendusTotal: rounds.reduce((n, r) => n + picksAttendus(r), 0),
  }
}

export async function chargerOptiPick(now: Date, urlJeu: string): Promise<ResultatLive> {
  const jour = (ecart: number) => partiesParis(new Date(now.getTime() + ecart * 86_400_000)).date
  const { data, error } = await supabase
    .from('tn_tournaments')
    .select('id, name, rounds, start_date')
    .in('status', ['running', 'upcoming'])
    .gte('start_date', jour(-JOURS_PERIME))
    .lte('start_date', jour(JOURS_AVANT))
    .order('start_date', { ascending: false })
    .limit(MAX_TOURNOIS)
  if (error) return { live: null, note: `Opti-Pick : ${error.message}` }

  const liste = (data ?? []) as Tournoi[]
  if (liste.length === 0) return calme('Aucun tournoi importé')

  let lus: (Etat | null)[]
  try {
    lus = await Promise.all(liste.map(lireEtat))
  } catch (e) {
    return { live: null, note: `Opti-Pick : ${e instanceof Error ? e.message : 'erreur'}.` }
  }
  const etats = lus.filter((e): e is Etat => e !== null)
  if (etats.length === 0) return calme('Plus de pick à préparer')

  const base = origine(urlJeu)
  const lienDe = (e: Etat) => (base ? `${base}/tournoi/${e.tournoi.id}/picks` : undefined)

  // À préparer d'abord, puis les tournois déjà prêts.
  etats.sort((a, b) => Number(a.ok) - Number(b.ok))
  const rangees: Rangee[] = etats.map(e => ({
    titre: nomCourt(e.tournoi.name),
    detail: [
      majuscule(libelleTour(e.tour)),
      e.reserves > 0 ? `${e.reserves} réservé${e.reserves > 1 ? 's' : ''}` : null,
      `tournoi ${e.posesTotal}/${e.attendusTotal} picks`,
    ]
      .filter(Boolean)
      .join(' · '),
    score: `${e.poses}/${e.attendus}`,
    ton: (e.ok ? 'ok' : 'afaire') as Ton,
    lien: lienDe(e),
  }))

  const aFaire = etats.filter(e => !e.ok)
  const manque = aFaire.reduce((n, e) => n + e.manque, 0)
  // Tout ce qui manque est déjà réservé : il n'y a qu'à valider.
  const aValider = aFaire.length > 0 && aFaire.every(e => e.manque === e.reserves)
  const principal = etats[0]

  return {
    live: {
      ton: manque > 0 ? 'afaire' : 'ok',
      contexte: etats.length > 1 ? `${etats.length} tournois en cours` : nomCourt(principal.tournoi.name),
      titre:
        manque > 0
          ? `${manque} pick${manque > 1 ? 's' : ''} à ${aValider ? 'valider' : 'préparer'}`
          : etats.length > 1
            ? 'Tous les picks sont prêts'
            : 'Picks prêts',
      lignes: [],
      rangees,
      echeance: null,
      lien: lienDe(principal),
    },
  }
}
