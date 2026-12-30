import { ArrowLeft, Coins, Lock, Scroll, Sparkles } from 'lucide-react'
import { BIBLE, levels, storyImage } from '../data/levels'
import { GOLDEN_CARDS } from '../data/chests'
import { dayNumber } from '../utils/day'
import { levelCard, type Progress } from '../utils/progress'

type Props = {
  progress: Progress
  onBack: () => void
}

/** «2026-12-24» → «24/12/2026». */
const shortDate = (key: string) => {
  const [year, month, day] = key.split('-')
  return `${day}/${month}/${year}`
}

/**
 * A colecção: um cartão por nível concluído, um por dia de Diário e os dourados
 * que saem dos baús. Os que faltam ficam em cinzento, para se ver o que há para ganhar.
 */
export function Collection({ progress, onBack }: Props) {
  const has = (id: string) => progress.cards.includes(id)
  const levelCards = levels.filter((level) => has(levelCard(level.id))).length
  const dailyCards = progress.cards.filter((id) => id.startsWith('dia:')).sort().reverse()
  const golden = GOLDEN_CARDS.filter((card) => has(card.id)).length
  const total = levels.length + GOLDEN_CARDS.length

  return (
    <section className="collection-wrap">
      <div className="wood collection-panel">
        <div className="paper collection-paper">
          <div className="levels-top">
            <div>
              <h2>A colecção</h2>
              <p>Um cartão por história, um por dia de Diário e os dourados dos baús.</p>
            </div>
            <div className="collection-pills">
              <span className="summary-pill">
                <Scroll size={18} />
                <span>
                  {levelCards + golden} / {total}
                </span>
              </span>
              <span className="summary-pill warm">
                <Coins size={18} />
                <span>{progress.coins}</span>
              </span>
            </div>
          </div>

          <div className="cards-grid">
            {levels.map((level, i) => {
              const aberto = has(levelCard(level.id))
              return (
                <article
                  key={level.id}
                  className={`verse-card ${aberto ? '' : 'is-locked'}`}
                  aria-label={`Cartão ${i + 1}: ${level.name}${aberto ? '' : ' (por ganhar)'}`}
                >
                  <div className="verse-card-image">
                    <img src={storyImage(level)} alt="" loading="lazy" />
                    <b>{i + 1}</b>
                    {!aberto && (
                      <span className="verse-card-lock">
                        <Lock size={16} />
                      </span>
                    )}
                  </div>
                  <strong>{aberto ? level.name : 'Por descobrir'}</strong>
                  <p>{aberto ? `«${level.verse}»` : `Conclui a etapa ${i + 1} da Aventura.`}</p>
                  <cite>{aberto ? level.ref : BIBLE.short}</cite>
                </article>
              )
            })}

            {GOLDEN_CARDS.map((card) => {
              const aberto = has(card.id)
              return (
                <article
                  key={card.id}
                  className={`verse-card is-gold ${aberto ? '' : 'is-locked'}`}
                  aria-label={`Cartão dourado: ${card.title}${aberto ? '' : ' (num baú)'}`}
                >
                  <div className="verse-card-image">
                    <span className="verse-card-gold">
                      <Sparkles size={30} />
                    </span>
                    {!aberto && (
                      <span className="verse-card-lock">
                        <Lock size={16} />
                      </span>
                    )}
                  </div>
                  <strong>{aberto ? card.title : 'Baú fechado'}</strong>
                  <p>{aberto ? `«${card.verse}»` : 'Sai de um baú da Aventura.'}</p>
                  <cite>{aberto ? card.ref : BIBLE.short}</cite>
                </article>
              )
            })}
          </div>

          <h3 className="collection-sub">
            <Sparkles size={17} /> Dias de Diário
          </h3>
          {dailyCards.length ? (
            <ul className="daily-cards">
              {dailyCards.map((id) => {
                const date = id.slice(4)
                const level = levels[dayNumber(date) % levels.length]
                return (
                  <li key={id} className="verse-card is-day">
                    <div className="verse-card-image">
                      <img src={storyImage(level)} alt="" loading="lazy" />
                    </div>
                    <strong>{shortDate(date)}</strong>
                    <p>«{level.verse}»</p>
                    <cite>{level.ref}</cite>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="collection-empty">
              Ainda não há dias de Diário. Resolve o tabuleiro do dia para ganhares o primeiro.
            </p>
          )}

          <button className="green panel-foot" onClick={onBack}>
            <ArrowLeft size={20} /> Voltar
          </button>
        </div>
      </div>
    </section>
  )
}
