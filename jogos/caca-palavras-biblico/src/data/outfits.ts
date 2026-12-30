import manto from '../assets/peregrino.webp'
import mantoPisca from '../assets/peregrino-pisca.webp'
import pastorFoto from '../assets/pastor.webp'
import pastorPisca from '../assets/pastor-pisca.webp'
import tunicaFoto from '../assets/tunica.webp'
import tunicaPisca from '../assets/tunica-pisca.webp'
import oracaoFoto from '../assets/oracao.webp'
import oracaoPisca from '../assets/oracao-pisca.webp'

/**
 * As roupas do Peregrino Angobot. Desbloqueiam-se com as estrelas da Aventura:
 * são 120 no total (40 histórias × 3 estrelas), e a última roupa abre a 90.
 */
export interface Outfit {
  id: string
  name: string
  about: string
  /** Estrelas necessárias para vestir esta roupa. */
  stars: number
  foto: string
  pisca: string
}

export const OUTFITS: Outfit[] = [
  {
    id: 'peregrino',
    name: 'Peregrino',
    about: 'O manto de viagem com que ele chega ao jogo.',
    stars: 0,
    foto: manto,
    pisca: mantoPisca,
  },
  {
    id: 'pastor',
    name: 'Pastor',
    about: 'Com o cajado na mão, como quem guia o rebanho.',
    stars: 30,
    foto: pastorFoto,
    pisca: pastorPisca,
  },
  {
    id: 'tunica',
    name: 'Escriba',
    about: 'A túnica azul de quem copia as Escrituras.',
    stars: 60,
    foto: tunicaFoto,
    pisca: tunicaPisca,
  },
  {
    id: 'oracao',
    name: 'Em oração',
    about: 'Mãos juntas, para os momentos mais difíceis.',
    stars: 90,
    foto: oracaoFoto,
    pisca: oracaoPisca,
  },
]

export const DEFAULT_OUTFIT = OUTFITS[0]

export const outfitById = (id: string | undefined) =>
  OUTFITS.find((outfit) => outfit.id === id) ?? DEFAULT_OUTFIT
