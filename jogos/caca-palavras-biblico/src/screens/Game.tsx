import { Check, Clock, Coins, Flame, Lightbulb, RotateCcw, Sparkles } from 'lucide-react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Board } from '../components/Board'
import { Mascot, type Mood } from '../components/Mascot'
import { DIFFICULTIES, levels, storyImage, type LevelDef } from '../data/levels'
import { useClock } from '../hooks/useClock'
import { clean, isBonus, matchWord, type Game as GameState } from '../utils/board'
import { foundWords } from '../utils/progress'
import { formatClock, wordCount } from '../utils/format'

type Props = {
  level: LevelDef
  game: GameState
  /** Falso enquanto houver um diálogo aberto. */
  running: boolean
  /** Em vez de «NÍVEL n / 15», mostra o modo (Desafio, Diário). */
  label?: string
  /** Falso quando o jogador desligou o cronómetro. */
  timed: boolean
  urgentAlerts: boolean
  sound: (notes: number[], gain?: number) => void
  /** Vibração curta, quando o jogador a tem ligada. */
  haptic: (pattern: number | number[]) => void
  onSecond: () => void
  onFound: (word: number, path: number[]) => void
  onHint: (word: number) => void
  /** Moedas do jogador, para comprar uma dica quando não há nenhuma. */
  coins: number
  /** Quanto custa uma dica comprada. */
  hintPrice: number
  onBuyHint: () => void
  onLevels: () => void
  onRestart: () => void
}

export function Game(props: Props) {
  const { level, game, running, urgentAlerts, sound, label, timed, haptic, coins, hintPrice } = props
  const { found, hints, hinted, paths, timeLeft, totalTime } = game
  const [hint, setHint] = useState<number[]>([])
  /** O Peregrino festeja quando encontra uma palavra e inclina-se na dica. */
  const [mood, setMood] = useState<Mood>('calmo')
  const moodTimer = useRef(0)
  useEffect(() => () => clearTimeout(moodTimer.current), [])
  function feel(next: Mood, ms: number) {
    setMood(next)
    clearTimeout(moodTimer.current)
    moodTimer.current = window.setTimeout(() => setMood('calmo'), ms)
  }
  /** Lido pelos leitores de ecrã. */
  const [news, setNews] = useState('')
  const hintTimer = useRef(0)
  useEffect(() => () => clearTimeout(hintTimer.current), [])

  const total = level.words.length
  const count = foundWords(level, game)
  const bonusFound = found[level.words.length] !== undefined
  const number = levels.indexOf(level) + 1
  /** Medidas da lista, para o CSS escolher o tamanho das letras. */
  const shape = {
    '--rows': Math.ceil(total / 2),
    '--long': Math.max(...level.words.map((word) => clean(word).length)),
  } as CSSProperties
  const urgency = timeLeft <= 12 ? 'danger' : timeLeft <= 25 ? 'warning' : ''

  useClock(running && timed, () => {
    const left = timeLeft - 1
    if (left === 0) sound([240, 180, 140], 0.09)
    else if (left <= 5 && urgentAlerts) sound([880], 0.035)
    props.onSecond()
  })

  function mark(path: number[]) {
    const word = matchWord(level.words, game, path)
    if (word < 0 && !bonusFound && isBonus(game, path)) {
      setHint([])
      setNews('Palavra bónus! Ganhaste uma dica.')
      sound([784, 988, 1175])
      haptic([16, 30, 20])
      feel('contente', 1400)
      props.onFound(level.words.length, path)
      return true
    }
    if (word < 0) {
      sound([210, 150])
      haptic([12, 40, 12])
      return false
    }
    if (!found[word]) {
      const missing = total - count - 1
      setHint([])
      setNews(
        `Encontraste ${level.words[word]}. ` +
          (missing === 1 ? 'Falta 1 palavra.' : `Faltam ${wordCount(missing)}.`)
      )
      sound(missing ? [660, 880, 1100] : [523, 659, 784, 1047, 1319])
      haptic(missing ? 22 : [18, 40, 18, 40, 30])
      feel('contente', 1200)
      props.onFound(word, path)
    }
    return true
  }

  function reveal() {
    const missing = [...level.words.keys()].filter((word) => !found[word])
    // Uma dica nova é sempre de uma palavra que ainda não teve dica.
    const fresh = missing.filter((word) => !hinted.includes(word))
    const pool = fresh.length ? fresh : missing
    const word = pool[Math.floor(Math.random() * pool.length)]
    setHint(paths[word].slice(0, 2))
    clearTimeout(hintTimer.current)
    hintTimer.current = window.setTimeout(() => {
      setHint([])
      setMood('calmo')
    }, 4500)
    sound([784, 1047])
    haptic(14)
    setMood('dica')
    props.onHint(word)
  }

  return (
    <section className="game">
      <Board game={game} hint={hint} onTouch={() => sound([480])} onMark={mark} />

      <aside className="wood" style={shape}>
        <div className="paper">
          <div
            className="scene"
            style={{
              backgroundImage: `linear-gradient(transparent 22%, #24190bd4), url(${storyImage(level)})`,
            }}
          >
            <div className="scene-top">
              <button
                className="stage-picker"
                onClick={props.onLevels}
                aria-label={
                  label ? `${label}. Voltar ao início` : `Nível ${number} de ${levels.length}. Escolher outro nível`
                }
              >
                <span>{label ?? `NÍVEL ${number} / ${levels.length}`}</span>
              </button>
              <span className={`diff-badge diff-${level.difficulty}`}>
                <Flame size={13} /> {DIFFICULTIES[level.difficulty].label}
              </span>
            </div>
            <h2>{level.name}</h2>
            <Mascot className="game-mascote" mood={mood} />
          </div>

          <div className="list">
            {timed ? (
              <div className={`timer-box ${urgency} ${urgentAlerts ? '' : 'calm'}`}>
                <div className="timer-label">
                  <Clock size={18} />
                  <span>Tempo</span>
                </div>
                <div className="timer-bar">
                  <div style={{ width: `${(timeLeft / totalTime) * 100}%` }} />
                </div>
                <strong>{formatClock(timeLeft)}</strong>
              </div>
            ) : (
              <div className="calm-note">
                <Clock size={16} /> Sem cronómetro · joga com calma
              </div>
            )}

            <div className="progress">
              <strong>Palavras</strong>
              <div className="track">
                <div style={{ width: `${(count / total) * 100}%` }} />
              </div>
              <b>
                {count} / {total}
              </b>
            </div>

            <ul className="words">
              {level.words.map((word, i) => (
                <li key={word} className={found[i] ? 'checked' : ''}>
                  <i>{found[i] && <Check />}</i>
                  {word}
                  {found[i] && <span className="sr-only"> (encontrada)</span>}
                </li>
              ))}
            </ul>

            {bonusFound && (
              <p className="bonus-note">
                <Sparkles size={16} /> Palavra bónus: {level.bonus}
              </p>
            )}

            <div className="actions">
              <button
                className="green"
                disabled={!hints || hint.length > 0 || !running}
                onClick={reveal}
              >
                <Lightbulb fill="#ffe34f" color="#fff4ae" /> Dica <small>{hints}</small>
              </button>
              {!hints && (
                <button
                  className="buy-hint"
                  disabled={!running || coins < hintPrice}
                  onClick={() => {
                    props.onBuyHint()
                    sound([880, 1175])
                  }}
                  aria-label={`Comprar uma dica por ${hintPrice} moedas`}
                >
                  <Coins size={16} /> {hintPrice}
                </button>
              )}
              <button className="orange" aria-label="Recomeçar o nível" onClick={props.onRestart}>
                <RotateCcw />
              </button>
            </div>
          </div>
        </div>
      </aside>

      <p className="sr-only" role="status">
        {news}
      </p>
    </section>
  )
}
