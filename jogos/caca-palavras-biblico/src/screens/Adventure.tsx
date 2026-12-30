import { Check, Coins, Lock, Sparkles, Star } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import type { ChestDef } from '../data/chests'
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

export function Adventure({ progress, onPlay, onLocked, onOpenChest }: Props) {
  const total = levels.reduce((sum, level) => sum + (progress.stars[level.id] ?? 0), 0)
  const [locked, setLocked] = useState(-1)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  function choose(index: number) {
    if (isUnlocked(progress, index)) return onPlay(index)
    onLocked(index)
    setLocked(index)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLocked(-1), 2200)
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

          <ol className="trail">
            {levels.map((level, i) => {
              const unlocked = isUnlocked(progress, i)
              const done = progress.completed.includes(level.id)
              const stars = progress.stars[level.id] ?? 0
              const board = openBoard(progress, level)
              return (
                <li key={level.id} className="trail-step">
                  <button
                    className={`step ${unlocked ? '' : 'is-locked'} ${
                      level.id === progress.current && unlocked ? 'is-current' : ''
                    }`}
                    onClick={() => choose(i)}
                    aria-disabled={!unlocked}
                    aria-label={`Etapa ${i + 1}: ${level.name}${
                      unlocked ? '' : ' (bloqueada)'
                    }${done ? ', concluída' : ''}`}
                  >
                    <span className="step-bubble">
                      <img src={storyImage(level)} alt="" loading="lazy" />
                      <b>{unlocked ? i + 1 : <Lock size={18} />}</b>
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

          <ChestRow progress={progress} onOpen={onOpenChest} />
        </div>
      </div>
    </section>
  )
}
