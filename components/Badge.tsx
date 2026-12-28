import type { Ton } from '@/lib/live/types'

/** L'étiquette d'état d'une tuile. « rien à faire » = aucune action ne m'attend (pas « résultats à jour »). */
export default function Badge({ ton, echeance }: { ton: Ton; echeance: string | null }) {
  if (ton === 'ok') return <span className="shrink-0 bg-black/35 px-2 py-0.5 text-[13px] font-semibold">rien à faire</span>
  if (ton !== 'urgent' && ton !== 'afaire') return null
  return (
    <span
      className={[
        'shrink-0 whitespace-nowrap px-2 py-0.5 text-[13px] font-semibold text-black',
        ton === 'urgent' ? 'bg-carton' : 'bg-balle',
      ].join(' ')}
    >
      {echeance ?? (ton === 'urgent' ? 'urgent' : 'à faire')}
    </span>
  )
}
