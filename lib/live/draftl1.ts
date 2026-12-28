import 'server-only'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { echeanceCourte, horloge, presse } from '@/lib/relatif'
import type { ResultatLive, Ton } from './types'

/**
 * Draft L1 : mes listes de la prochaine journée sont-elles prêtes, et quand
 * est-elle verrouillée (premier coup d'envoi) ?
 *
 * Les tables ld_* sont fermées au public : on les LIT avec la clé
 * service-role, côté serveur uniquement. Aucune écriture ici.
 */

const MOI = 'Daddy'
/** Gardiens, défenseurs, milieux, attaquants : une liste par poste. */
const POSTES = 4
/** Une liste vide ne devient « à faire » que dans les derniers jours. */
const RAPPEL_MS = 3 * 86_400_000

export async function chargerDraftL1(now: Date): Promise<ResultatLive> {
  const db = supabaseAdmin()
  const [configRes, moiRes] = await Promise.all([
    db.from('ld_config').select('start_gw').limit(1).maybeSingle<{ start_gw: number }>(),
    db.from('ld_participants').select('id').eq('name', MOI).maybeSingle<{ id: number }>(),
  ])
  if (configRes.error || moiRes.error || !moiRes.data) return { live: null, note: 'Draft L1 : lecture impossible.' }

  const journeeRes = await db
    .from('ld_gameweeks')
    .select('gw, lock_at, lock_known')
    .gte('gw', configRes.data?.start_gw ?? 1)
    .gt('lock_at', now.toISOString())
    .order('gw', { ascending: true })
    .limit(1)
    .maybeSingle<{ gw: number; lock_at: string; lock_known: boolean }>()
  if (journeeRes.error) return { live: null, note: 'Draft L1 : lecture du calendrier impossible.' }
  const journee = journeeRes.data
  if (!journee) {
    return { live: { ton: 'calme', contexte: 'Ligue 1', titre: 'Saison terminée', lignes: [], echeance: null } }
  }

  const listesRes = await db.from('ld_lists').select('pos, ids').eq('participant_id', moiRes.data.id).eq('gw', journee.gw)
  if (listesRes.error) return { live: null, note: 'Draft L1 : lecture des listes impossible.' }
  const pretes = (listesRes.data as { pos: number; ids: unknown[] | null }[]).filter(l => (l.ids?.length ?? 0) > 0).length

  const verrou = new Date(journee.lock_at)
  const complet = pretes >= POSTES
  const proche = verrou.getTime() - now.getTime() < RAPPEL_MS
  const ton: Ton = complet ? 'ok' : presse(verrou, now) ? 'urgent' : proche ? 'afaire' : 'calme'
  const restant = ton === 'urgent' || ton === 'afaire' ? horloge(verrou, now) : null

  return {
    live: {
      ton,
      contexte: journee.lock_known ? `J${journee.gw} · ${echeanceCourte(verrou, now)}` : `J${journee.gw} · horaire à confirmer`,
      titre: complet ? 'Listes prêtes' : pretes === 0 ? 'Listes à remplir' : `${pretes} listes sur ${POSTES}`,
      lignes: [],
      echeance: restant ? `dans ${restant}` : null,
    },
  }
}
