import { ArrowLeft, Coins, Lock, Scroll, Sparkles } from 'lucide-react'
import { BIBLE, levels, storyImage } from '../data/levels'
import { GOLDEN_CARDS } from '../data/chests'
import { chapterViews } from '../data/chapters'
import { dayNumber } from '../utils/day'
import { levelCard, readDayCard, type Progress } from '../utils/progress'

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
 * A colecção: um cartão por história, um por dia de Diário e os dourados dos
 * baús e dos chefes. Os que faltam ficam em cinzento, para se ver o que há para
 * ganhar. As histórias vêm agrupadas pelos mesmos capítulos do caminho.
 */
export function Collection({ progress, onBack }: Props) {
  const has = (id: string) => progress.cards.includes(id)
  const levelCards = levels.filter((level) => has(levelCard(level.id))).length
  const dailyCards = progress.cards
    .filter((id) => id.startsWith('dia:'))
    .sort((a, b) => b.localeCompare(a))
  const golden = GOLDEN_CARDS.filter((card) => has(card.id)).length
  const total = levels.length + GOLDEN_CARDS.length
  const chapters = chapterViews()

  return (
    <section className="collection-wrap">
      <div className="wood collection-panel">
        <div className="paper collection-paper">
          <div className="levels-top">
            <div>
              <h2>A colecção</h2>
              <p>Um cartão por história, um por dia de Diário e os dourados dos baús e dos chefes.</p>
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

          {chapters.map((chapter, c) => (
            <div className="chapter" key={chapter.id}>
              <div className="chapter-band collection-band">
                <h3>
                  <b>{c + 1}</b> {chapter.name}
                </h3>
                <span>
                  {chapter.levels.filter((level) => has(levelCard(level.id))).length} de{' '}
                  {chapter.levels.length}
                </span>
              </div>

              <div className="cards-grid">
                {chapter.levels.map((level) => {
                  const i = levels.indexOf(level)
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
              </div>
            </div>
          ))}

          <h3 className="collection-sub">
            <Sparkles size={17} /> Cartões dourados
          </h3>
          <div className="cards-grid">
            {GOLDEN_CARDS.map((card) => {
              const aberto = has(card.id)
              return (
                <article
                  key={card.id}
                  className={`verse-card is-gold ${aberto ? '' : 'is-locked'}`}
                  aria-label={`Cartão dourado: ${card.title}${aberto ? '' : ' (por ganhar)'}`}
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
                  <strong>{aberto ? card.title : 'Por descobrir'}</strong>
                  <p>{aberto ? `«${card.verse}»` : 'Sai de um baú ou do chefe de um capítulo.'}</p>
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
                const dia = readDayCard(id)
                if (!dia) return null
                const level =
                  levels.find((item) => item.id === dia.levelId) ??
                  levels[dayNumber(dia.date) % levels.length]
                return (
                  <li key={id} className="verse-card is-day">
                    <div className="verse-card-image">
                      <img src={storyImage(level)} alt="" loading="lazy" />
                    </div>
                    <strong>{shortDate(dia.date)}</strong>
                    <p>{level.name}</p>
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
