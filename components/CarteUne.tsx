import type { CSSProperties } from 'react'
import type { Ligne, Rangee, ResultatLive, Ton } from '@/lib/live/types'
import type { Game } from '@/lib/supabase'
import { themeDe } from '@/lib/theme'
import Photo from './Photo'

/**
 * Tuile « vivante » d'un jeu à la une, façon Windows Phone : grande tuile
 * (4 × 2 cases) avec la photo du jeu et l'essentiel ; toutes les quelques
 * secondes elle glisse vers le haut pour montrer le détail (tournois en
 * cours, comptes…), puis redescend. Animation coupée si l'appareil demande
 * moins de mouvement : les deux faces sont alors empilées.
 */

function Badge({ ton, echeance }: { ton: Ton; echeance: string | null }) {
  if (ton === 'ok') {
    return <span className="shrink-0 bg-white/20 px-2 py-0.5 text-[13px] font-semibold">à jour</span>
  }
  if (ton !== 'urgent' && ton !== 'afaire') return null
  return (
    <span
      className={[
        'shrink-0 px-2 py-0.5 text-[13px] font-semibold',
        ton === 'urgent' ? 'bg-carton text-white' : 'bg-balle text-black',
      ].join(' ')}
    >
      {ton === 'urgent' ? 'urgent' : 'à faire'}
      {echeance && <span className="font-normal"> · {echeance}</span>}
    </span>
  )
}

function Puce({ ton }: { ton?: Ton }) {
  const couleur = ton === 'urgent' ? 'bg-carton' : ton === 'afaire' ? 'bg-balle' : ton === 'ok' ? 'bg-white' : 'bg-white/40'
  return <span aria-hidden="true" className={`mt-[6px] h-2 w-2 shrink-0 ${couleur}`} />
}

function Detail({ rangees, lignes }: { rangees: Rangee[]; lignes: Ligne[] }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-center gap-1.5 overflow-hidden">
      {rangees.slice(0, 3).map((r, i) => (
        <div key={`${r.titre}-${i}`} className="flex items-center gap-2.5">
          <Puce ton={r.ton} />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-[15px] font-semibold">{r.titre}</p>
            <p className="truncate text-[12.5px] text-white/80">{r.detail}</p>
          </div>
          {r.score && <p className="shrink-0 text-[26px] font-light leading-none tabular-nums">{r.score}</p>}
        </div>
      ))}
      {lignes.slice(0, rangees.length > 0 ? 1 : 4).map(l => (
        <p key={l.texte} className="flex gap-2 text-[13.5px] leading-snug">
          <Puce ton={l.ton} />
          <span className="min-w-0 truncate">{l.texte}</span>
        </p>
      ))}
    </div>
  )
}

export default function CarteUne({ jeu, resultat, rang }: { jeu: Game; resultat: ResultatLive | undefined; rang: number }) {
  const theme = themeDe(jeu)
  const live = resultat?.live ?? null
  const ton: Ton = live?.ton ?? 'calme'

  // Un seul tournoi : sa rangée devient le grand chiffre et une ligne de détail.
  const rangees = live?.rangees ?? []
  const unique = rangees.length === 1 ? rangees[0] : null
  const chiffre = live?.chiffre ?? (unique?.score ? { valeur: unique.score, legende: 'picks du tour' } : undefined)
  const lignes: Ligne[] = unique ? [{ texte: unique.detail, ton: unique.ton }, ...(live?.lignes ?? [])] : (live?.lignes ?? [])
  const rangeesDetail = unique ? [] : rangees
  const aUnDos = rangeesDetail.length > 0 || lignes.length > 0

  // Les tuiles ne basculent pas toutes en même temps.
  const style = { background: theme.accent, '--delai': `${-3 - rang * 4.5}s` } as CSSProperties

  return (
    <a
      href={(unique?.lien ?? live?.lien) || jeu.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${jeu.nom} : ${live ? `${live.contexte}, ${live.titre}` : 'ouvrir le jeu'}`}
      className={['tuile col-span-4 row-span-2', aUnDos ? 'tuile-vivante' : ''].join(' ')}
      style={style}
    >
      <div className="defile">
        {/* Face avant : la photo et l'essentiel. */}
        <div className="face relative">
          <Photo theme={theme} largeur={720} prioritaire={rang < 2} />
          <div className="relative flex h-full flex-col p-3.5 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[15px] font-semibold leading-tight [text-shadow:0_1px_3px_rgba(0,0,0,.4)]">{jeu.nom}</p>
              <Badge ton={ton} echeance={live?.echeance ?? null} />
            </div>
            <div className="mt-auto flex items-end justify-between gap-3 [text-shadow:0_1px_4px_rgba(0,0,0,.45)]">
              <div className="min-w-0">
                <p className="truncate text-[13px] text-white/85">{live ? live.contexte : 'statut indisponible'}</p>
                <p className="line-clamp-2 text-[24px] font-medium leading-[1.08] sm:text-[28px]">
                  {live ? live.titre : 'ouvrir le jeu'}
                </p>
              </div>
              {chiffre && (
                <div className="shrink-0 text-right">
                  <p className="text-[44px] font-light leading-[0.85] tabular-nums sm:text-[56px]">{chiffre.valeur}</p>
                  <p className="mt-1 text-[11px] text-white/80">{chiffre.legende}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Face arrière : le détail, sur la couleur du jeu. */}
        {aUnDos && live && (
          <div className="face relative flex flex-col bg-black/15 p-3.5 sm:p-4">
            <p className="truncate text-[13px] text-white/85">{live.contexte}</p>
            <Detail rangees={rangeesDetail} lignes={lignes} />
            <p className="text-[13px] font-semibold">{jeu.nom}</p>
          </div>
        )}
      </div>
    </a>
  )
}
