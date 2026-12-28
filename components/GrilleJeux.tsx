import { Suspense } from 'react'
import { chargerLive } from '@/lib/live'
import { estSource } from '@/lib/live/types'
import type { Game } from '@/lib/supabase'
import CarteUne from './CarteUne'
import Tuile from './Tuile'

/**
 * Tous les jeux, dans l'ordre des réglages : plus un jeu est haut dans la
 * liste, plus sa tuile est grande (1er : très grande, 2e : large, puis carrées).
 */

function Case({ jeu, rang, resultat, enAttente }: { jeu: Game; rang: number; resultat: Awaited<ReturnType<typeof chargerLive>>; enAttente?: boolean }) {
  if (rang > 1) return <Tuile jeu={jeu} resultat={resultat} />
  return <CarteUne jeu={jeu} resultat={resultat} taille={rang === 0 ? 'heros' : 'large'} enAttente={enAttente} />
}

async function CaseVivante({ jeu, rang, now }: { jeu: Game; rang: number; now: Date }) {
  return <Case jeu={jeu} rang={rang} resultat={await chargerLive(jeu, now)} />
}

export default function GrilleJeux({ jeux, now }: { jeux: Game[]; now: Date }) {
  return (
    <div className="grille">
      {jeux.map((jeu, rang) =>
        estSource(jeu.source_type) ? (
          // En attendant le statut, la tuile est déjà là et déjà cliquable.
          <Suspense key={jeu.id} fallback={<Case jeu={jeu} rang={rang} resultat={null} enAttente />}>
            <CaseVivante jeu={jeu} rang={rang} now={now} />
          </Suspense>
        ) : (
          <Case key={jeu.id} jeu={jeu} rang={rang} resultat={null} />
        ),
      )}
    </div>
  )
}
