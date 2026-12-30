import { BookOpen, Coins, GraduationCap, LayoutGrid, Lightbulb, Map as MapIcon, Play, Settings, ShieldCheck, Shirt, Star, Sunrise, Timer, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Mascot } from '../components/Mascot'
import { MODES, type ModeId } from '../data/modes'
import { DIFFICULTIES, levels, levelTime, storyImage, type TimerPace } from '../data/levels'
import { formatClock, wordCount } from '../utils/format'
import { firstPending, foundWords, openBoard, type Progress } from '../utils/progress'

const ICONS = {
  aventura: MapIcon,
  classico: BookOpen,
  escola: GraduationCap,
  desafio: Timer,
  diario: Sunrise,
}

type Props = {
  progress: Progress
  pace: TimerPace
  /** Quantos dias seguidos o jogador abriu o diário. */
  dias: number
  onMode: (mode: ModeId) => void
  onPlay: (index: number) => void
  onCollection: () => void
  onOutfit: () => void
  onOptions: () => void
  onAbout: () => void
}

export function Home({
  progress,
  pace,
  dias,
  onMode,
  onPlay,
  onCollection,
  onOutfit,
  onOptions,
  onAbout,
}: Props) {
  const pending = firstPending(progress)
  const current = levels.findIndex((level) => level.id === progress.current)
  // Continua o que ficou a meio; se não houver nada a meio, segue para o próximo por concluir.
  const index = openBoard(progress, levels[current]) || pending < 0 ? current : pending
  const level = levels[index]
  const board = openBoard(progress, level)
  const found = board ? foundWords(level, board) : 0
  const started = !!board && (found > 0 || board.timeLeft < board.totalTime)
  const [fala, setFala] = useState('Sou o Peregrino Angobot. Escolhe tu, eu sigo!')

  return (
    <section className="home-wrap">
      <div className="home-row">
        <div className="wood home-panel">
          <div className="paper home-paper">
            <div className="home-hero">
              <div className="home-stats">
                <span className="pill-badge">
                  <Trophy size={16} /> {progress.completed.length} / {levels.length} concluídos
                </span>
                <span className="pill-badge warm">
                  <ShieldCheck size={16} /> Desbloqueado: nível{' '}
                  {pending < 0 ? levels.length : pending + 1}
                </span>
                <span className="pill-badge coins">
                  <Coins size={16} /> {progress.coins} moedas
                </span>
                {progress.bonusHints > 0 && (
                  <span className="pill-badge hot">
                    <Lightbulb size={16} /> {progress.bonusHints}{' '}
                    {progress.bonusHints === 1 ? 'dica pronta' : 'dicas prontas'}
                  </span>
                )}
              </div>
              <h2>Escolhe o teu modo</h2>
              <p className="home-desc">
                Cinco maneiras de caçar as {levels.length} histórias da Bíblia — com tempo ou com
                calma.
              </p>
            </div>

            <div className="modes-grid">
              {MODES.map((mode) => {
                const Icon = ICONS[mode.id]
                const extra =
                  mode.id === 'desafio'
                    ? progress.best > 0
                      ? `Recorde: ${progress.best}`
                      : 'Sem recorde ainda'
                    : mode.id === 'diario'
                      ? dias > 1
                        ? `${dias} dias seguidos`
                        : 'Um por dia'
                      : undefined
                return (
                  <button
                    key={mode.id}
                    className={`mode-card tone-${mode.tone}`}
                    onClick={() => onMode(mode.id)}
                    onMouseEnter={() => setFala(mode.fala)}
                    onFocus={() => setFala(mode.fala)}
                  >
                    <span className="mode-icon">
                      <Icon size={24} />
                    </span>
                    <span className="mode-text">
                      <strong>{mode.name}</strong>
                      <span>{mode.about}</span>
                      {extra && <em>{extra}</em>}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="continue-card">
              <img src={storyImage(level)} alt="" />
              <div className="continue-info">
                <div className="continue-badges">
                  <span className="lvl-tag">NÍVEL {index + 1}</span>
                  <span className={`diff-tag diff-${level.difficulty}`}>
                    {DIFFICULTIES[level.difficulty].label}
                  </span>
                  {!!progress.stars[level.id] && (
                    <span className="stars-inline" aria-label={`${progress.stars[level.id]} estrelas`}>
                      {[1, 2, 3].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          className={star <= progress.stars[level.id] ? 'on' : ''}
                          aria-hidden="true"
                        />
                      ))}
                    </span>
                  )}
                </div>
                <h3>{level.name}</h3>
                <p>
                  {started
                    ? `${found} de ${wordCount(level.words.length)} · Faltam ${formatClock(board.timeLeft)}`
                    : pending < 0
                      ? 'Concluíste todos os níveis! Joga outra vez.'
                      : `${wordCount(level.words.length)} · Tempo: ${formatClock(levelTime(level, pace))}`}
                </p>
              </div>
              <button className="green home-play-btn" onClick={() => onPlay(index)}>
                <Play fill="currentColor" size={20} />
                {started ? 'Continuar' : 'Jogar'} nível {index + 1}
              </button>
            </div>

            <div className="home-menu-grid">
              <button className="wood-btn home-secondary" onClick={onCollection}>
                <LayoutGrid size={22} /> Colecção
              </button>
              <button className="wood-btn home-secondary" onClick={onOutfit}>
                <Shirt size={22} /> Peregrino
              </button>
              <button className="wood-btn home-secondary" onClick={onOptions}>
                <Settings size={22} /> Opções
              </button>
            </div>

            <button className="credit" onClick={onAbout}>
              Desenvolvido por <strong>AngoBot Digital AO</strong>
            </button>
          </div>
        </div>

        <Mascot className="home-mascote" mood="calmo" fala={fala} />
      </div>
    </section>
  )
}
