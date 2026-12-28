import Link from 'next/link'
import { Suspense } from 'react'
import { pageProtegee } from '@/auth/pageProtegee'
import AutoRefresh from '@/components/AutoRefresh'
import GrilleJeux from '@/components/GrilleJeux'
import { IconeReglages } from '@/components/icones'
import { lireJeux } from '@/lib/donnees'
import { chargerLive } from '@/lib/live'
import { jourEnToutesLettres } from '@/lib/relatif'
import type { Game } from '@/lib/supabase'
import { maintenant } from '@/lib/time'

const PHRASES = ['rien à faire sur les jeux suivis', 'une chose à faire', 'deux choses à faire', 'trois choses à faire']

/**
 * Compte les ACTIONS qui m'attendent, jamais la fraîcheur des résultats. Elle ne
 * parle que des jeux suivis (ceux qui ont une source), et une lecture ratée ou
 * incomplète est toujours dite : « rien à faire » doit pouvoir être cru.
 */
async function Phrase({ jeux, now }: { jeux: Game[]; now: Date }) {
  const resultats = await Promise.all(jeux.map(j => chargerLive(j, now)))
  const n = resultats.filter(r => ['afaire', 'urgent'].includes(r?.live?.ton ?? '')).length
  const phrase = PHRASES[n] ?? `${n} choses à faire`
  const illisible = resultats.some(r => r && (!r.live || r.note))
  if (!illisible) return <>{phrase}</>
  return <>{n > 0 ? `${phrase}, un statut n’a pas pu être vérifié` : 'un statut n’a pas pu être vérifié'}</>
}

export default async function Accueil() {
  await pageProtegee()
  const now = maintenant()
  const jeux = await lireJeux()

  return (
    <main className="accueil mx-auto w-full max-w-[880px] px-3 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1.25rem)] sm:px-6 sm:pt-10">
      <AutoRefresh />
      <header className="mb-4 flex items-end justify-between gap-4 px-1">
        <div className="min-w-0">
          <h1 className="-ml-0.5 text-[44px] font-light leading-[1] tracking-tight sm:text-[60px]">mes jeux</h1>
          <p className="mt-1.5 text-[15px] text-white/75 sm:text-[17px]">
            {jourEnToutesLettres(now).toLowerCase()}
            <Suspense fallback={null}>
              <span className="hidden sm:inline"> · </span>
              <br className="sm:hidden" />
              <Phrase jeux={jeux} now={now} />
            </Suspense>
          </p>
        </div>
        <Link href="/reglages" aria-label="Réglages" className="-mr-2 grid h-12 w-12 shrink-0 place-items-center text-white/75 hover:text-white">
          <IconeReglages className="h-7 w-7" />
        </Link>
      </header>

      {jeux.length > 0 ? (
        <GrilleJeux jeux={jeux} now={now} />
      ) : (
        <Link href="/reglages?ajouter=1" className="flex h-14 items-center justify-center bg-tableau font-semibold">
          Ajouter un jeu
        </Link>
      )}
    </main>
  )
}
