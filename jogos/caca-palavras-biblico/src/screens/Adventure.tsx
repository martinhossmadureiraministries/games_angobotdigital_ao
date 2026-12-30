import { Check, Coins, Crown, LocateFixed, Lock, Sparkles, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ChestDef } from '../data/chests'
import { chapterAt, chapterViews } from '../data/chapters'
import { levels, storyImage } from '../data/levels'
import { ChestRow } from '../components/Chests'
import { isUnlocked, openBoard, type Progress } from '../utils/progress'

type Props = {
  progress: Progress
  onPlay: (index: number) => void
  onLocked: (index: number) => void
  onOpenChest: (chest: ChestDef) => void
}

/** Estrelas de uma etapa: as ganhas ficam cheias, as que faltam ficam vazias. */
function Stars({ count }: { count: number }) {
  return (
    <span className="stars" aria-label={count ? `${count} de 3 estrelas` : 'Sem estrelas'}>
      {[1, 2, 3].map((star) => (
        <Star key={star} className={star <= count ? 'on' : ''} size={14} aria-hidden="true" />
      ))}
    </span>
  )
}

/**
 * O caminho das 40 histórias, com uma faixa por capítulo. A última etapa de cada
 * capítulo é chefe (moldura dourada) e entrega o cartão dourado do capítulo.
 */
export function Adventure({ progress, onPlay, onLocked, onOpenChest }: Props) {
  const total = levels.reduce((sum, level) => sum + (progress.stars[level.id] ?? 0), 0)
  const [locked, setLocked] = useState(-1)
  const timer = useRef(0)
  const bands = useRef<Record<string, HTMLDivElement | null>>({})
  useEffect(() => () => clearTimeout(timer.current), [])

  const chapters = chapterViews()
  const onde = levels.findIndex((level) => level.id === progress.current)
  const meu = chapterAt(onde >= 0 ? onde : 0)

  function choose(index: number) {
    if (isUnlocked(progress, index)) return onPlay(index)
    onLocked(index)
    setLocked(index)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLocked(-1), 2200)
  }

  function ondeEstou() {
    const band = meu && bands.current[meu.id]
    if (!band) return
    band.scrollIntoView({ block: 'start', behavior: 'smooth' })
    band.focus({ preventScroll: true })
  }

  return (
    <section className="adventure-wrap">
      <div className="wood adventure-panel">
        <div className="paper adventure-paper">
          <div className="levels-top">
            <div>
              <h2>A aventura</h2>
              <p>Cada etapa abre a seguinte. Junta as três estrelas em todas.</p>
            </div>
            <div className="collection-pills">
              <span className="summary-pill">
                <Sparkles size={18} />
                <span>
                  {total} / {levels.length * 3}
                </span>
              </span>
              <span className="summary-pill warm">
                <Coins size={18} />
                <span>{progress.coins}</span>
              </span>
              <button className="where-am-i" onClick={ondeEstou}>
                <LocateFixed size={16} /> Onde estou
              </button>
            </div>
          </div>

          {locked >= 0 && (
            <div className="locked-banner" role="alert">
              <Lock size={17} />
              <span>
                Conclui a <strong>etapa {locked}</strong> para abrires a etapa {locked + 1}.
              </span>
            </div>
          )}

          {chapters.map((chapter, c) => {
            const feitas = chapter.levels.filter((level) => progress.completed.includes(level.id))
              .length
            const estrelas = chapter.levels.reduce(
              (sum, level) => sum + (progress.stars[level.id] ?? 0),
              0
            )
            return (
              <div className="chapter" key={chapter.id}>
                <div
                  className={`chapter-band ${chapter.id === meu?.id ? 'is-here' : ''}`}
                  ref={(node) => {
                    bands.current[chapter.id] = node
                  }}
                  tabIndex={-1}
                >
                  <h3>
                    <b>{c + 1}</b> {chapter.name}
                  </h3>
                  <span>
                    {feitas} de {chapter.levels.length} · {estrelas}/{chapter.levels.length * 3}{' '}
                    estrelas
                  </span>
                </div>

                <ol className="trail">
                  {chapter.levels.map((level, i) => {
                    const index = chapter.start + i
                    const unlocked = isUnlocked(progress, index)
                    const done = progress.completed.includes(level.id)
                    const stars = progress.stars[level.id] ?? 0
                    const board = openBoard(progress, level)
                    const chief = level.id === chapter.chief.id
                    return (
                      <li key={level.id} className="trail-step">
                        <button
                          className={`step ${unlocked ? '' : 'is-locked'} ${
                            level.id === progress.current && unlocked ? 'is-current' : ''
                          } ${chief ? 'is-chief' : ''}`}
                          onClick={() => choose(index)}
                          aria-disabled={!unlocked}
                          aria-label={`Etapa ${index + 1}: ${level.name}${
                            chief ? ', chefe do capítulo' : ''
                          }${unlocked ? '' : ' (bloqueada)'}${done ? ', concluída' : ''}`}
                        >
                          <span className="step-bubble">
                            <img src={storyImage(level)} alt="" loading="lazy" />
                            <b>{unlocked ? index + 1 : <Lock size={18} />}</b>
                            {chief && (
                              <span className="step-chief" title="Chefe do capítulo">
                                <Crown size={13} aria-hidden="true" />
                              </span>
                            )}
                            {done && (
                              <span className="step-done">
                                <Check size={14} />
                              </span>
                            )}
                          </span>
                          <span className="step-name">{level.name}</span>
                          <Stars count={stars} />
                          {board && <span className="step-half">a meio</span>}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              </div>
            )
          })}

          <ChestRow progress={progress} onOpen={onOpenChest} />
        </div>
      </div>
    </section>
  )
}
