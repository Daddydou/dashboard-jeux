import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Game } from '@/lib/supabase'
import { themeDe } from '@/lib/theme'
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

/** Un jeu sans statut en direct : une tuile carrée (2 × 2 cases) avec sa photo. */
export default function Tuile({ jeu }: { jeu: Game }) {
  const theme = themeDe(jeu)
  return (
    <a
      href={jeu.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ouvrir ${jeu.nom}`}
      className="tuile col-span-2 row-span-2"
      style={{ background: theme.accent }}
    >
      <Photo theme={theme} largeur={360} />
      <span className="relative flex h-full flex-col justify-end p-3 [text-shadow:0_1px_3px_rgba(0,0,0,.45)]">
        {jeu.emoji && <span className="mb-auto text-2xl" aria-hidden="true">{jeu.emoji}</span>}
        <span className="text-[15px] font-semibold leading-tight">{jeu.nom}</span>
        {jeu.notes && <span className="truncate text-[12px] text-white/80">{jeu.notes}</span>}
      </span>
    </a>
  )
}

/** Petite tuile de service (réglages, ajout), sans photo. */
export function TuileOutil({ href, libelle, icone, couleur }: { href: string; libelle: string; icone: ReactNode; couleur: string }) {
  return (
    <Link href={href} className="tuile col-span-2 row-span-2" style={{ background: couleur }}>
      <span className="flex h-full flex-col p-3">
        <span className="grid flex-1 place-items-center">{icone}</span>
        <span className="text-[15px] font-semibold leading-tight">{libelle}</span>
      </span>
    </Link>
  )
}
