import { useEffect, useState } from 'react'
import type { Outfit } from '../data/outfits'
import { useOutfit } from './Outfit'

export type Mood = 'calmo' | 'contente' | 'dica' | 'atento'

type Props = {
  /** Muda a pose: respira devagar, festeja, aponta uma dica ou fica atento. */
  mood?: Mood
  /** Balão de fala. Sem texto, não aparece balão nenhum. */
  fala?: string
  className?: string
  /** Força uma roupa; sem isto, usa a que o jogador escolheu. */
  outfit?: Outfit
}

/** O Peregrino Angobot, o mascote da AngoBot em roupas de tempos bíblicos. */
export function Mascot({ mood = 'calmo', fala, className = '', outfit }: Props) {
  const [olhosFechados, setOlhosFechados] = useState(false)
  const escolhida = useOutfit()
  const roupa = outfit ?? escolhida

  // Pisca de vez em quando. Com movimento reduzido, os olhos ficam abertos.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let vivo = true
    let espera = 0
    let fecho = 0
    const agenda = () => {
      espera = window.setTimeout(() => {
        if (!vivo) return
        if (!document.hidden) {
          setOlhosFechados(true)
          fecho = window.setTimeout(() => vivo && setOlhosFechados(false), 110)
        }
        agenda()
      }, 2600 + Math.random() * 3600)
    }
    agenda()
    return () => {
      vivo = false
      clearTimeout(espera)
      clearTimeout(fecho)
    }
  }, [])

  return (
    <div className={`mascote is-${mood} ${className}`}>
      {fala && <p className="mascote-fala">{fala}</p>}
      <div className="mascote-anima">
        <img className="mascote-corpo" src={roupa.foto} alt="" />
        <img
          className="mascote-pisca"
          src={roupa.pisca}
          alt=""
          aria-hidden="true"
          style={{ opacity: olhosFechados ? 1 : 0 }}
        />
      </div>
    </div>
  )
}
