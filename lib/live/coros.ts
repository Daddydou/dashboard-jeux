import 'server-only'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { partiesParis } from '@/lib/time'
import type { ResultatLive } from './types'

/**
 * Coros : la prochaine séance prévue au programme.
 *
 * La carte ne dit jamais « à faire » : une séance terminée n'apparaît qu'après
 * la synchronisation de la montre, l'alerte resterait donc affichée à tort.
 * Tables coros_* privées : LECTURE avec la clé service-role, côté serveur.
 */

type Seance = { session_date: string; title: string; duration_min: number | null }

const formatJour = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', weekday: 'long', day: 'numeric' })

export async function chargerCoros(now: Date): Promise<ResultatLive> {
  const aujourdhui = partiesParis(now).date
  const demain = partiesParis(new Date(now.getTime() + 86_400_000)).date
  const { data, error } = await supabaseAdmin()
    .from('coros_plan')
    .select('session_date, title, duration_min')
    .eq('status', 'prevu')
    .gte('session_date', aujourdhui)
    .order('session_date', { ascending: true })
    .limit(1)
    .maybeSingle<Seance>()
  if (error) return { live: null, note: 'Coros : lecture du programme impossible.' }
  if (!data) {
    return { live: { ton: 'calme', contexte: 'Programme', titre: 'Aucune séance prévue', lignes: [], echeance: null } }
  }
  const jour =
    data.session_date === aujourdhui
      ? 'Aujourd’hui'
      : data.session_date === demain
        ? 'Demain'
        : formatJour.format(new Date(`${data.session_date}T12:00:00Z`)).replace(/^./, c => c.toUpperCase())
  return {
    live: {
      ton: 'calme',
      contexte: data.duration_min ? `${jour} · ${data.duration_min} min` : jour,
      // « Haut du corps (pompes, tirage) » → « Haut du corps ».
      titre: data.title.replace(/\s*\([^)]*\)\s*$/, '') || data.title,
      lignes: [],
      echeance: null,
    },
  }
}
