import type { ResultatLive } from '@/lib/live/types'
import type { Game } from '@/lib/supabase'
import { themeDe } from '@/lib/theme'
import Badge from './Badge'
import Photo from './Photo'

/** L'initiale du jeu (ou son emoji) sur un carré de sa couleur de tuile. */
export function Monogramme({ jeu, taille = 'grand' }: { jeu: Pick<Game, 'nom' | 'emoji' | 'couleur' | 'source_type'>; taille?: 'grand' | 'petit' }) {
  return (
    <span
      aria-hidden="true"
      className={[
        'grid shrink-0 place-items-center font-semibold text-white',
        taille === 'grand' ? 'h-12 w-12 text-2xl' : 'h-9 w-9 text-lg',
      ].join(' ')}
      style={{ background: themeDe(jeu).accent }}
    >
      {jeu.emoji || jeu.nom.trim().charAt(0).toUpperCase()}
    </span>
  )
}

/** Du 3e jeu au dernier : une tuile carrée (2 × 2 cases), avec l'essentiel de son statut s'il en a un. */
export default function Tuile({ jeu, resultat }: { jeu: Game; resultat: ResultatLive | null }) {
  const theme = themeDe(jeu)
  const live = resultat?.live ?? null
  // Un seul tournoi en cours : la tuile ouvre directement sa page.
  const lien = live?.rangees?.length === 1 ? live.rangees[0].lien : undefined
  const detail = live ? live.contexte : resultat ? 'statut indisponible' : (jeu.notes ?? 'non suivi')
  const titre = live?.titre ?? theme.accroche ?? null
  const signale = live && live.ton !== 'calme'
  return (
    <a
      href={(lien ?? live?.lien) || jeu.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ouvrir ${jeu.nom}${live ? ` : ${live.contexte}, ${live.titre}` : ''}`}
      className="tuile col-span-2 row-span-2"
      style={{ background: theme.accent }}
    >
      <Photo theme={theme} largeur={360} />
      <span className="relative flex h-full flex-col p-3">
        <span className="text-[16px] font-semibold leading-tight">{jeu.nom}</span>
        {signale && (
          <span className="mt-1.5 flex">
            <Badge ton={live.ton} echeance={live.echeance} />
          </span>
        )}
        <span className="mt-auto">
          {detail && <span className="block truncate text-[13px] text-white/85">{detail}</span>}
          {titre && <span className="line-clamp-2 text-[17px] font-medium leading-[1.12] sm:text-[19px]">{titre}</span>}
        </span>
      </span>
    </a>
  )
}
