import { ArrowLeft, Check, Lock, Star } from 'lucide-react'
import { levels } from '../data/levels'
import { OUTFITS } from '../data/outfits'
import { totalStars, type Progress } from '../utils/progress'

type Props = {
  progress: Progress
  onChoose: (id: string) => void
  onBack: () => void
}

/** Escolher a roupa do Peregrino. Cada roupa abre com um certo número de estrelas. */
export function Peregrino({ progress, onChoose, onBack }: Props) {
  const stars = totalStars(progress)

  return (
    <section className="outfits-wrap">
      <div className="wood outfits-panel">
        <div className="paper outfits-paper">
          <div className="levels-top">
            <div>
              <h2>O Peregrino Angobot</h2>
              <p>Ganha estrelas na Aventura para lhe dares outras roupas.</p>
            </div>
            <div className="summary-pill">
              <Star size={18} />
              <span>
                {stars} / {levels.length * 3}
              </span>
            </div>
          </div>

          <div className="outfits-grid">
            {OUTFITS.map((outfit) => {
              const aberta = stars >= outfit.stars
              const escolhida = progress.outfit === outfit.id
              return (
                <button
                  key={outfit.id}
                  className={`outfit-card ${aberta ? '' : 'is-locked'} ${escolhida ? 'is-on' : ''}`}
                  onClick={() => aberta && onChoose(outfit.id)}
                  aria-disabled={!aberta}
                  aria-label={`${outfit.name}${
                    aberta ? (escolhida ? ', escolhida' : ', disponível') : `, faltam ${outfit.stars - stars} estrelas`
                  }`}
                >
                  <img src={outfit.foto} alt="" loading="lazy" />
                  <strong>{outfit.name}</strong>
                  {aberta ? (
                    escolhida ? (
                      <span className="outfit-on">
                        <Check size={14} /> Escolhida
                      </span>
                    ) : (
                      <span className="outfit-go">Escolher</span>
                    )
                  ) : (
                    <span className="outfit-lock">
                      <Lock size={13} /> {outfit.stars} estrelas
                    </span>
                  )}
                  <em>{outfit.about}</em>
                </button>
              )
            })}
          </div>

          <button className="green panel-foot" onClick={onBack}>
            <ArrowLeft size={20} /> Voltar
          </button>
        </div>
      </div>
    </section>
  )
}
