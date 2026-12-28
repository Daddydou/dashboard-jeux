import type { Ligne, Rangee, ResultatLive, Ton } from '@/lib/live/types'
import type { Game } from '@/lib/supabase'
import { themeDe } from '@/lib/theme'
import Badge from './Badge'
import Photo from './Photo'

/**
 * Les deux premiers jeux : le 1er en très grande tuile (`heros`), le 2e en
 * tuile large. Tout est visible d'un coup d'œil, rien ne défile.
 */

function Puce({ ton }: { ton?: Ton }) {
  const couleur = ton === 'urgent' ? 'bg-carton' : ton === 'afaire' ? 'bg-balle' : ton === 'ok' ? 'bg-white' : 'bg-white/40'
  return <span aria-hidden="true" className={`mt-[7px] h-2 w-2 shrink-0 ${couleur}`} />
}

function Lignes({ lignes }: { lignes: Ligne[] }) {
  return (
    <ul className="flex flex-col gap-1 border-t border-white/25 pt-2.5 sm:gap-1.5 sm:pt-3">
      {lignes.map(l => (
        <li key={l.texte} className="flex gap-2 text-[14px] leading-snug sm:text-[15px]">
          <Puce ton={l.ton} />
          <span className="min-w-0 truncate">{l.texte}</span>
        </li>
      ))}
    </ul>
  )
}

function Rangees({ rangees, max }: { rangees: Rangee[]; max: number }) {
  const reste = rangees.length - max
  return (
    <ul className="flex flex-col gap-1">
      {rangees.slice(0, max).map((r, i) => (
        <li key={`${r.titre}-${i}`} className="flex items-baseline gap-2 text-[14px] leading-tight">
          <span className="shrink-0 font-semibold">{r.titre}</span>
          <span className="min-w-0 flex-1 truncate text-white/80">{r.detail}</span>
          {r.score && <span className="shrink-0 font-semibold tabular-nums">{r.score}</span>}
        </li>
      ))}
      {reste > 0 && <li className="text-[13px] text-white/80">et {reste} de plus</li>}
    </ul>
  )
}

type Props = {
  jeu: Game
  resultat: ResultatLive | null
  taille: 'heros' | 'large'
  /** Le statut n'est pas encore arrivé : on ne dit pas « indisponible ». */
  enAttente?: boolean
}

export default function CarteUne({ jeu, resultat, taille, enAttente = false }: Props) {
  const theme = themeDe(jeu)
  const heros = taille === 'heros'
  const live = resultat?.live ?? null
  const enPanne = !!resultat && !live

  // Un seul tournoi : le lien de la tuile va droit sur lui, son score devient le grand chiffre.
  const rangees = live?.rangees ?? []
  const unique = rangees.length === 1 ? rangees[0] : null
  const chiffre = live?.chiffre ?? (unique?.score ? { valeur: unique.score, legende: 'picks du tour' } : undefined)
  const lignes: Ligne[] = unique ? [{ texte: unique.detail, ton: unique.ton }, ...(live?.lignes ?? [])] : (live?.lignes ?? [])

  const contexte = live?.contexte ?? (enPanne ? 'statut indisponible' : enAttente ? null : 'non suivi')
  const titre = live?.titre ?? (enAttente ? null : (theme.accroche ?? 'ouvrir le jeu'))

  return (
    <a
      href={(unique?.lien ?? live?.lien) || jeu.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ouvrir ${jeu.nom}${live ? ` : ${live.contexte}, ${live.titre}` : ''}`}
      className={['tuile col-span-4', heros ? 'row-span-3 sm:row-span-4' : 'row-span-2'].join(' ')}
      style={{ background: theme.accent }}
    >
      <Photo theme={theme} largeur={720} prioritaire voile="fort" />
      <div className="relative flex h-full flex-col gap-2.5 p-3.5 sm:gap-3 sm:p-4">
        <div className="flex items-start justify-between gap-3">
          <p className="text-[17px] font-semibold leading-tight">{jeu.nom}</p>
          <Badge ton={live?.ton ?? 'calme'} echeance={live?.echeance ?? null} />
        </div>
        {/* Le contexte garde toute la largeur : le grand chiffre ne le coupe pas. */}
        <div className="mt-auto">
          {contexte && <p className="mb-0.5 truncate text-[13px] text-white/85 sm:text-[14px]">{contexte}</p>}
          <div className="flex items-end justify-between gap-3">
            {titre && (
              <p
                className={[
                  'min-w-0 text-balance font-medium leading-[1.05]',
                  heros ? 'line-clamp-3 text-[28px] sm:text-[40px]' : 'line-clamp-2 text-[24px] sm:text-[28px]',
                ].join(' ')}
              >
                {titre}
              </p>
            )}
            {chiffre && (
              <div className="shrink-0 text-right">
                <p
                  className={[
                    'font-light leading-[0.85] tabular-nums',
                    heros ? 'text-[52px] sm:text-[76px]' : 'text-[44px]',
                  ].join(' ')}
                >
                  {chiffre.valeur}
                </p>
                <p className="mt-1 text-[12px] text-white/85">{chiffre.legende}</p>
              </div>
            )}
          </div>
        </div>
        {rangees.length > 1 && <Rangees rangees={rangees} max={heros ? 4 : 2} />}
        {lignes.length > 0 && <Lignes lignes={lignes.slice(0, heros ? 4 : 1)} />}
      </div>
    </a>
  )
}
