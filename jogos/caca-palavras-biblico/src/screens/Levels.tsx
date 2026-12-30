import { Check, Clock, Lock, Trophy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DIFFICULTIES, levels, levelTime, storyImage, type TimerPace } from '../data/levels'
import { formatClock } from '../utils/format'
import { foundWords, isUnlocked, openBoard, type Progress } from '../utils/progress'

type Props = {
  progress: Progress
  pace: TimerPace
  onPlay: (index: number) => void
  onLocked: () => void
}

export function Levels({ progress, pace, onPlay, onLocked }: Props) {
  const [locked, setLocked] = useState(-1)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  function choose(index: number) {
    if (isUnlocked(progress, index)) return onPlay(index)
    onLocked()
    setLocked(index)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setLocked(-1), 2200)
  }

  return (
    <section className="levels-wrap">
      <div className="wood levels-panel">
        <div className="paper levels-paper">
          <div className="levels-top">
            <div>
              <h2>Escolher nível</h2>
              <p>Conclui um nível para desbloquear o seguinte.</p>
            </div>
            <div className="summary-pill">
              <Trophy size={18} />
              <span>
                {progress.completed.length} / {levels.length}
              </span>
            </div>
          </div>

          {locked >= 0 && (
            <div className="locked-banner" role="alert">
              <Lock size={17} />
              <span>
                Conclui o <strong>nível {locked}</strong> para abrires o nível {locked + 1}.
              </span>
            </div>
          )}

          <div className="levels-grid">
            {levels.map((level, i) => {
              const unlocked = isUnlocked(progress, i)
              const done = progress.completed.includes(level.id)
              const board = openBoard(progress, level)
              const status = !unlocked
                ? `Bloqueado · Termina o nível ${i}`
                : board
                  ? `A meio · ${foundWords(level, board)}/${level.words.length} (${formatClock(board.timeLeft)})`
                  : done
                    ? 'Concluído · Jogar outra vez'
                    : 'Pronto a jogar'
              return (
                <button
                  key={level.id}
                  className={`level-card ${unlocked ? '' : 'is-locked'} ${
                    locked === i ? 'shake' : ''
                  } ${level.id === progress.current && unlocked ? 'is-current' : ''}`}
                  onClick={() => choose(i)}
                  aria-disabled={!unlocked}
                >
                  <div className="level-thumb">
                    <img src={storyImage(level)} alt="" loading="lazy" />
                    <span className="level-num">{i + 1}</span>
                    {!unlocked && (
                      <div className="lock-veil">
                        <Lock size={26} />
                      </div>
                    )}
                    {done && (
                      <div className="done-badge">
                        <Check size={16} />
                      </div>
                    )}
                  </div>
                  <div className="level-body">
                    <div className="level-meta">
                      <span className={`diff-tag diff-${level.difficulty}`}>
                        {DIFFICULTIES[level.difficulty].label}
                      </span>
                      <span className="time-tag">
                        <Clock size={12} /> {formatClock(levelTime(level, pace))}
                      </span>
                    </div>
                    <h3>{level.name}</h3>
                    <p className="level-status">{status}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
