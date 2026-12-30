import { ArrowLeft, GraduationCap, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { levels, storyImage } from '../data/levels'
import { chapterViews } from '../data/chapters'
import { QUESTIONS } from '../data/questions'
import { DIFFICULTIES } from '../data/levels'
import type { Progress } from '../utils/progress'

type Props = {
  progress: Progress
  onPlay: (index: number) => void
  onReset: () => void
  onBack: () => void
}

/**
 * Modo Escola: todas as histórias abertas, sem cronómetro e com uma pergunta
 * no fim de cada tabuleiro. Serve para uma aula.
 */
export function School({ progress, onPlay, onReset, onBack }: Props) {
  const aula = progress.school
  const temAula = aula.boards > 0
  const chapters = chapterViews()
  /** 'todos' mostra as 40; um capítulo mostra só as histórias desse grupo. */
  const [filtro, setFiltro] = useState('todos')
  const abertas = levels
    .map((level, index) => ({ level, index }))
    .filter(({ level }) => {
      if (filtro === 'todos') return true
      const chapter = chapters.find((item) => item.id === filtro)
      return chapter ? chapter.levels.some((item) => item.id === level.id) : true
    })

  return (
    <section className="levels-wrap">
      <div className="wood levels-panel">
        <div className="paper levels-paper">
          <div className="levels-top">
            <div>
              <h2>Modo Escola</h2>
              <p>
                Sem cronómetro. Cada tabuleiro acaba com uma pergunta sobre a história.
              </p>
            </div>
            <div className="summary-pill">
              <GraduationCap size={18} />
              <span>
                {aula.boards} {aula.boards === 1 ? 'tabuleiro' : 'tabuleiros'}
              </span>
            </div>
          </div>

          <div className="school-bar">
            <span>
              Na aula: <strong>{aula.words}</strong> palavras ·{' '}
              <strong>{aula.hints}</strong> {aula.hints === 1 ? 'dica' : 'dicas'} ·{' '}
              <strong>{aula.right}</strong> de <strong>{aula.asked}</strong> perguntas certas
            </span>
            <button className="school-reset" onClick={onReset} disabled={!temAula}>
              <RotateCcw size={16} /> Nova aula
            </button>
          </div>

          <div className="school-filter" role="group" aria-label="Filtrar por capítulo">
            <button
              className={filtro === 'todos' ? 'is-on' : ''}
              onClick={() => setFiltro('todos')}
              aria-pressed={filtro === 'todos'}
            >
              Todas
            </button>
            {chapters.map((chapter) => (
              <button
                key={chapter.id}
                className={filtro === chapter.id ? 'is-on' : ''}
                onClick={() => setFiltro(chapter.id)}
                aria-pressed={filtro === chapter.id}
              >
                {chapter.name}
              </button>
            ))}
          </div>

          <div className="levels-grid">
            {abertas.map(({ level, index: i }) => {
              const pergunta = QUESTIONS[level.id]
              return (
                <button
                  key={level.id}
                  className="level-card school-card"
                  onClick={() => onPlay(i)}
                  aria-label={`História ${i + 1}: ${level.name}, sem cronómetro, com pergunta no fim`}
                >
                  <div className="level-thumb">
                    <img src={storyImage(level)} alt="" loading="lazy" />
                    <span className="level-num">{i + 1}</span>
                    <div className="done-badge">
                      <GraduationCap size={16} />
                    </div>
                  </div>
                  <div className="level-body">
                    <div className="level-meta">
                      <span className={`diff-tag diff-${level.difficulty}`}>
                        {DIFFICULTIES[level.difficulty].label}
                      </span>
                      <span className="time-tag">sem tempo</span>
                    </div>
                    <h3>{level.name}</h3>
                    <p className="level-status">
                      {pergunta ? pergunta.ask : 'Pergunta por escrever'}
                    </p>
                  </div>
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
