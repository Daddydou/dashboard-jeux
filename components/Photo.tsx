import { urlPhoto, type Theme } from '@/lib/theme'

/**
 * La photo d'une tuile, teintée dans la couleur d'accent du jeu (photo en
 * niveaux de gris, multipliée par l'accent), avec un voile en bas pour que le
 * texte blanc reste lisible. Purement décorative.
 */
type Props = {
  theme: Theme
  largeur: number
  prioritaire?: boolean
  /** `fort` : la tuile porte plusieurs lignes de texte, le voile monte plus haut. */
  voile?: 'leger' | 'fort'
}

export default function Photo({ theme, largeur, prioritaire = false, voile = 'leger' }: Props) {
  return (
    <span aria-hidden="true" className="absolute inset-0" style={{ background: theme.accent }}>
      {/* Photo servie et redimensionnée par le CDN d'Unsplash : pas besoin de next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={urlPhoto(theme.photo, largeur)}
        srcSet={`${urlPhoto(theme.photo, largeur)} 1x, ${urlPhoto(theme.photo, largeur * 2)} 2x`}
        alt=""
        loading={prioritaire ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover opacity-90 mix-blend-multiply"
        style={{
          objectPosition: theme.position ?? '50% 50%',
          filter: `grayscale(1) contrast(1.15) brightness(${theme.eclat ?? 1.05})`,
        }}
      />
      <span
        className={[
          'absolute inset-0 bg-gradient-to-t',
          voile === 'fort' ? 'from-black/75 via-black/45 to-black/15' : 'from-black/70 via-black/25 to-black/10',
        ].join(' ')}
      />
    </span>
  )
}
