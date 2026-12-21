import { cache, Suspense } from 'react'
import { pageProtegee } from '@/auth/pageProtegee'
import AutoRefresh from '@/components/AutoRefresh'
import CarteUne from '@/components/CarteUne'
import { IconePlus, IconeReglages } from '@/components/icones'
import Tuile, { TuileOutil } from '@/components/Tuile'
import { lireJeux } from '@/lib/donnees'
import { chargerLive } from '@/lib/live'
import { estSource } from '@/lib/live/types'
import { jourEnToutesLettres } from '@/lib/relatif'
import type { Game } from '@/lib/supabase'
import { maintenant } from '@/lib/time'

/** Une seule lecture des sources par affichage, même si deux composants la demandent. */
const lireLive = cache(chargerLive)

const PHRASES = ['tout est à jour', 'une chose t’attend', 'deux choses t’attendent', 'trois choses t’attendent']

async function Phrase({ jeux, now }: { jeux: Game[]; now: Date }) {
  const resultats = await lireLive(jeux, now)
  const n = jeux.filter(j => ['afaire', 'urgent'].includes(resultats[j.id]?.live?.ton ?? '')).length
  return <>{PHRASES[n] ?? `${n} choses t’attendent`}</>
}

async function TuilesVivantes({ jeux, now }: { jeux: Game[]; now: Date }) {
  const resultats = await lireLive(jeux, now)
  return (
    <>
      {jeux.map((j, i) => (
        <CarteUne key={j.id} jeu={j} resultat={resultats[j.id]} rang={i} />
      ))}
    </>
  )
}

function TuilesEnAttente({ n }: { n: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <div key={i} aria-hidden="true" className="col-span-4 row-span-2 animate-pulse bg-white/10" />
      ))}
    </>
  )
}

export default async function Accueil() {
  await pageProtegee()
  const now = maintenant()
  const jeux = await lireJeux()
  const une = jeux.filter(j => estSource(j.source_type))
  const autres = jeux.filter(j => !estSource(j.source_type))
  // Les raccourcis vont par deux sur une rangée : la tuile « ajouter » ne
  // s'affiche que si elle complète la rangée.
  const avecAjout = (autres.length + 1) % 2 === 1

  return (
    <main className="accueil mx-auto w-full max-w-[880px] px-3 pb-[calc(env(safe-area-inset-bottom)+2rem)] pt-[calc(env(safe-area-inset-top)+1.5rem)] sm:px-6 sm:pt-12">
      <AutoRefresh />
      <header className="mb-5 px-1">
        <p className="text-[13px] text-white/60">{jourEnToutesLettres(now).toLowerCase()}</p>
        <h1 className="-ml-0.5 text-[52px] font-light leading-[1] tracking-tight sm:text-[72px]">mes jeux</h1>
        {une.length > 0 && (
          <p className="mt-1.5 text-[17px] font-light text-white/80">
            <Suspense fallback={<span className="opacity-0">…</span>}>
              <Phrase jeux={une} now={now} />
            </Suspense>
          </p>
        )}
      </header>

      <div className="grille">
        {une.length > 0 && (
          <Suspense fallback={<TuilesEnAttente n={une.length} />}>
            <TuilesVivantes jeux={une} now={now} />
          </Suspense>
        )}
        {autres.map(j => (
          <Tuile key={j.id} jeu={j} />
        ))}
        <TuileOutil href="/reglages" libelle="réglages" couleur="#2D3846" icone={<IconeReglages className="h-11 w-11" strokeWidth={1.4} />} />
        {(avecAjout || jeux.length === 0) && (
          <TuileOutil href="/reglages?ajouter=1" libelle="ajouter un jeu" couleur="#1B1F26" icone={<IconePlus className="h-11 w-11" strokeWidth={1.4} />} />
        )}
      </div>
    </main>
  )
}
