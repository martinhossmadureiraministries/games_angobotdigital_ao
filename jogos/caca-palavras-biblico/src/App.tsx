import { useEffect, useRef, useState } from 'react'
import {
  HelpDialog,
  ResetDialog,
  RestartDialog,
  TimeoutDialog,
  WonDialog,
} from './components/GameDialogs'
import { ChestDialog } from './components/Chests'
import { QuizDialog, SchoolEndDialog } from './components/SchoolDialogs'
import { ChallengeDialog, DailyDialog } from './components/ModeDialogs'
import { OutfitProvider } from './components/Outfit'
import { outfitById, OUTFITS } from './data/outfits'
import { Header } from './components/Header'
import { DIFFICULTIES, levels, levelTime } from './data/levels'
import { QUESTIONS } from './data/questions'
import type { ChestDef } from './data/chests'
import type { ModeId } from './data/modes'
import { useBack } from './hooks/useBack'
import { About } from './screens/About'
import { Adventure } from './screens/Adventure'
import { Collection } from './screens/Collection'
import { School } from './screens/School'
import { Game } from './screens/Game'
import { Home } from './screens/Home'
import { Levels } from './screens/Levels'
import { Options } from './screens/Options'
import { Peregrino } from './screens/Peregrino'
import { Splash } from './screens/Splash'
import { generateBoard, type Game as GameState } from './utils/board'
import { dayKey, dayNumber, seeded } from './utils/day'
import { vibrate } from './utils/haptics'
import { loadOptions, saveOptions, type GameOptions } from './utils/options'
import {
  boardStatus,
  buyHint,
  chestStatus,
  emptyProgress,
  foundWords,
  HINT_PRICE,
  loadProgress,
  markDaily,
  markSchool,
  markFound,
  openBoard,
  openChest,
  passSecond,
  payCoins,
  resetSchool,
  saveProgress,
  spendHint,
  startBoard,
} from './utils/progress'
import { tone } from './utils/sound'

type Screen =
  | 'splash'
  | 'home'
  | 'adventure'
  | 'levels'
  | 'options'
  | 'about'
  | 'peregrino'
  | 'collection'
  | 'school'
  | 'game'
type DialogKind = 'help' | 'restart' | 'reset' | 'end' | null

/** Tabuleiro fora do progresso: Desafio, Diário e Escola não mexem nos níveis. */
type Extra = { mode: 'desafio' | 'diario' | 'escola'; levelId: string; game: GameState }

/** Fim de um tabuleiro da Escola: a pergunta e, depois, o resumo. */
type Aula = { levelId: string; words: number; hints: number; right: boolean | null }

/** Segundos do modo Desafio. */
const CHALLENGE_TIME = 60

export default function App() {
  const [options, setOptions] = useState(loadOptions)
  const [progress, setProgress] = useState(loadProgress)
  /** Ecrãs abertos, do primeiro ao actual. Voltar tira o último. */
  const [stack, setStack] = useState<Screen[]>(['splash'])
  const [dialog, setDialog] = useState<DialogKind>(null)
  /** Baú acabado de abrir, para o aviso do prémio. */
  const [chest, setChest] = useState<ChestDef | null>(null)
  /** Tabuleiro da Escola que acabou, à espera da pergunta e do resumo. */
  const [aula, setAula] = useState<Aula | null>(null)
  const [extra, setExtra] = useState<Extra | null>(null)
  /** Muda a cada tabuleiro novo, para o ecrã do jogo começar do zero. */
  const [round, setRound] = useState(0)
  const main = useRef<HTMLElement>(null)

  const screen = stack[stack.length - 1]
  const index = levels.findIndex((level) => level.id === progress.current)
  const level = (extra && levels.find((item) => item.id === extra.levelId)) || levels[index]
  const game = screen === 'game' ? (extra?.game ?? progress.boards[level.id]) : undefined
  const status = game && boardStatus(level, game)
  const outfit = outfitById(progress.outfit)
  const modal =
    dialog ?? (game && status !== 'playing' ? (extra ? 'end' : status) : null)

  useEffect(() => saveProgress(progress), [progress])

  // Ao acabar um Desafio ou um Diário, guarda o recorde ou marca o dia.
  const finished = extra && game && status !== 'playing' ? status : null
  useEffect(() => {
    if (!extra || !game || !finished) return
    if (extra.mode === 'desafio') {
      const found = Object.keys(game.found).length
      setProgress((old) => (found > old.best ? { ...old, best: found } : old))
    } else if (extra.mode === 'diario' && finished === 'won') {
      setProgress((old) => markDaily(old, dayKey(), extra.levelId))
    }
    // Só quando o tabuleiro acaba; o resto muda a cada palavra encontrada.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])
  // A Escola faz a pergunta assim que o tabuleiro fica resolvido.
  useEffect(() => {
    if (extra?.mode !== 'escola' || status !== 'won' || aula) return
    setAula({
      levelId: level.id,
      words: foundWords(level, game!),
      hints: Math.max(0, DIFFICULTIES[level.difficulty].hints - game!.hints),
      right: QUESTIONS[level.id] ? null : true,
    })
  }, [extra?.mode, status, aula, level, game])

  useEffect(() => saveOptions(options), [options])
  useEffect(() => {
    window.scrollTo(0, 0)
    // No jogo, o foco vai para o tabuleiro (ver Board).
    if (screen !== 'game') main.current?.focus({ preventScroll: true })
  }, [screen])

  const sound = (notes: number[], gain?: number) => tone(notes, options.sound, gain)

  function open(next: Screen) {
    setStack((old) => [...old, next])
    sound([550])
  }

  function ask(next: DialogKind) {
    setDialog(next)
    sound([550])
  }

  function goHome() {
    setDialog(null)
    setExtra(null)
    setAula(null)
    setStack(['home'])
    sound([520])
  }

  /** Fecha o que estiver por cima. Devolve falso quando já não há para onde voltar. */
  function back(): boolean {
    if (aula) goHome()
    else if (chest) setChest(null)
    else if (dialog) setDialog(null)
    else if (modal) goHome()
    else if (stack.length > 1) {
      if (screen === 'game') setExtra(null)
      setStack((old) => old.slice(0, -1))
      sound([520])
    } else return false
    return true
  }
  useBack(back)

  /** Retoma o tabuleiro a meio ou, se não houver (ou `fresh`), monta um novo. */
  function play(target: number, fresh = false) {
    const chosen = levels[target]
    const last = progress.boards[chosen.id]
    const retomado = fresh ? undefined : openBoard(progress, chosen)
    const board = retomado ?? generateBoard(chosen, levelTime(chosen, options.timerPace), last?.paths)
    // As dicas ganhas nos baús entram no tabuleiro novo e ficam gastas.
    const extra = retomado ? 0 : progress.bonusHints
    setExtra(null)
    setProgress((old) => {
      const inicio = startBoard(old, chosen.id, extra ? { ...board, hints: board.hints + extra } : board)
      return extra ? { ...inicio, bonusHints: 0 } : inicio
    })
    setRound((old) => old + 1)
    setDialog(null)
    setStack((old) => [...old.filter((item) => item !== 'game'), 'game'])
    sound([440, 660])
  }

  /** Monta um tabuleiro para o Desafio ou para o Diário. */
  function startMode(mode: ModeId) {
    if (mode === 'aventura') return open('adventure')
    if (mode === 'classico') return open('levels')
    if (mode === 'escola') return open('school')

    const day = dayNumber()
    const target = mode === 'diario' ? levels[day % levels.length] : levels[Math.floor(Math.random() * levels.length)]
    const time = mode === 'desafio' ? CHALLENGE_TIME : levelTime(target, options.timerPace)
    const random = mode === 'diario' ? seeded(day + 1) : Math.random
    setExtra({ mode, levelId: target.id, game: generateBoard(target, time, undefined, random) })
    setDialog(null)
    setStack(['home', 'game'])
    setRound((old) => old + 1)
    sound([440, 660])
  }

  /** Abre uma história da Escola: tabuleiro novo, sem cronómetro. */
  function playSchool(target: number) {
    const chosen = levels[target]
    const board = generateBoard(chosen, levelTime(chosen, options.timerPace))
    setExtra({ mode: 'escola', levelId: chosen.id, game: board })
    setAula(null)
    setDialog(null)
    setRound((old) => old + 1)
    setStack((old) => [...old.filter((item) => item !== 'game'), 'game'])
    sound([440, 660])
  }

  /** Resposta à pergunta da Escola: conta na aula e mostra o resumo. */
  function answerQuiz(right: boolean) {
    if (!aula) return
    setAula({ ...aula, right })
    setProgress((old) => markSchool(old, { words: aula.words, hints: aula.hints, right }))
    sound(right ? [523, 659, 784] : [210, 150])
  }

  /** Volta a montar o tabuleiro do Desafio ou do Diário. */
  function restartExtra() {
    if (!extra) return
    const target = levels.find((item) => item.id === extra.levelId)!
    const time = extra.mode === 'desafio' ? CHALLENGE_TIME : levelTime(target, options.timerPace)
    const random = extra.mode === 'diario' ? seeded(dayNumber() + 1) : Math.random
    setExtra({
      ...extra,
      game: generateBoard(target, time, extra.game.paths, random),
    })
    setDialog(null)
    setRound((old) => old + 1)
    sound([440, 660])
  }

  /** Abre um baú da Aventura que já foi ganho. */
  function openChestNow(def: ChestDef) {
    if (chestStatus(progress, def) !== 'pronto') return
    setProgress((old) => openChest(old, def))
    setChest(def)
    sound([523, 659, 784, 1047])
    vibrate([14, 40, 14], options.vibrate)
  }

  /** Compra uma dica com moedas, no tabuleiro do nível ou num modo à parte. */
  function buyHintNow() {
    if (extra) {
      if (progress.coins < HINT_PRICE) return
      setExtra((old) => (old ? { ...old, game: { ...old.game, hints: old.game.hints + 1 } } : old))
      setProgress((old) => payCoins(old, HINT_PRICE))
      return
    }
    setProgress((old) => buyHint(old, level.id))
  }

  /** Veste uma roupa já desbloqueada pelas estrelas. */
  function chooseOutfit(id: string) {
    if (!OUTFITS.some((item) => item.id === id)) return
    setProgress((old) => ({ ...old, outfit: id }))
    sound([660, 880])
  }

  function changeOptions(patch: Partial<GameOptions>) {
    const next = { ...options, ...patch }
    setOptions(next)
    tone([600], next.sound)
  }

  function resetProgress() {
    setProgress(emptyProgress())
    goHome()
  }

  return (
    <OutfitProvider outfit={outfit}>
    <main ref={main} tabIndex={-1} className={`screen-${screen}`}>
      {screen === 'splash' ? (
        <Splash onDone={() => setStack(['home'])} />
      ) : (
        <Header
          screen={screen}
          story={game && !extra ? { number: index + 1, name: level.name } : undefined}
          sound={options.sound}
          onHome={goHome}
          onBack={back}
          onOptions={() => open('options')}
          onSound={() => changeOptions({ sound: !options.sound })}
          onHelp={() => ask('help')}
        />
      )}

      {screen === 'home' && (
        <Home
          progress={progress}
          pace={options.timerPace}
          dias={progress.daily.streak}
          onMode={startMode}
          onPlay={play}
          onCollection={() => open('collection')}
          onOutfit={() => open('peregrino')}
          onOptions={() => open('options')}
          onAbout={() => open('about')}
        />
      )}

      {screen === 'adventure' && (
        <Adventure
          progress={progress}
          onPlay={play}
          onLocked={() => sound([180, 150])}
          onOpenChest={openChestNow}
        />
      )}

      {screen === 'levels' && (
        <Levels progress={progress} pace={options.timerPace} onPlay={play} onLocked={() => sound([180, 150])} />
      )}

      {screen === 'options' && (
        <Options options={options} onChange={changeOptions} onReset={() => ask('reset')} onBack={back} />
      )}

      {screen === 'about' && <About onBack={back} />}

      {screen === 'collection' && <Collection progress={progress} onBack={back} />}

      {screen === 'school' && (
        <School
          progress={progress}
          onPlay={playSchool}
          onReset={() => setProgress(resetSchool)}
          onBack={back}
        />
      )}

      {screen === 'peregrino' && (
        <Peregrino progress={progress} onChoose={chooseOutfit} onBack={back} />
      )}

      {game && (
        <Game
          key={round}
          level={level}
          game={game}
          running={!modal}
          urgentAlerts={options.urgentAlerts}
          timed={extra?.mode === 'escola' ? false : options.timed}
          label={
            extra
              ? extra.mode === 'desafio'
                ? 'DESAFIO'
                : extra.mode === 'diario'
                  ? 'DIÁRIO'
                  : 'ESCOLA'
              : undefined
          }
          sound={sound}
          haptic={(pattern) => vibrate(pattern, options.vibrate)}
          coins={progress.coins}
          hintPrice={HINT_PRICE}
          onBuyHint={buyHintNow}
          onSecond={() => {
            if (extra) {
              setExtra((old) =>
                old ? { ...old, game: { ...old.game, timeLeft: Math.max(0, old.game.timeLeft - 1) } } : old
              )
            } else setProgress((old) => passSecond(old, level.id))
          }}
          onFound={(word, path) => {
            if (extra) {
              setExtra((old) =>
                old ? { ...old, game: { ...old.game, found: { ...old.game.found, [word]: path } } } : old
              )
            } else setProgress((old) => markFound(old, level, word, path, options.timed))
          }}
          onHint={(word) => {
            if (extra) {
              setExtra((old) =>
                old && !old.game.hinted.includes(word)
                  ? {
                      ...old,
                      game: {
                        ...old.game,
                        hints: Math.max(0, old.game.hints - 1),
                        hinted: [...old.game.hinted, word],
                      },
                    }
                  : old
              )
            } else setProgress((old) => spendHint(old, level.id, word))
          }}
          onLevels={() => (extra ? goHome() : open('levels'))}
          onRestart={() => (extra ? restartExtra() : ask('restart'))}
        />
      )}

      {chest && <ChestDialog chest={chest} onClose={() => setChest(null)} />}

      {aula && aula.levelId === level.id && (
        aula.right === null && QUESTIONS[level.id] ? (
          <QuizDialog
            level={level}
            question={QUESTIONS[level.id]}
            onAnswer={answerQuiz}
            onLeave={goHome}
          />
        ) : aula.right !== null ? (
          <SchoolEndDialog
            progress={progress}
            last={{
              levelId: aula.levelId,
              words: aula.words,
              total: level.words.length,
              hints: aula.hints,
              right: aula.right,
            }}
            onAgain={() => {
              setAula(null)
              setExtra(null)
              setDialog(null)
              setStack(['home', 'school'])
            }}
            onHome={goHome}
          />
        ) : null
      )}

      {modal === 'help' && <HelpDialog onClose={() => setDialog(null)} />}
      {modal === 'restart' && (
        <RestartDialog
          level={level}
          onClose={() => setDialog(null)}
          onRestart={() => play(index, true)}
        />
      )}
      {modal === 'reset' && <ResetDialog onClose={() => setDialog(null)} onReset={resetProgress} />}

      {modal === 'end' && game && extra && extra.mode !== 'escola' && (
        extra.mode === 'desafio' ? (
          <ChallengeDialog
            won={status === 'won'}
            found={Object.keys(game.found).length}
            total={level.words.length}
            best={Math.max(progress.best, Object.keys(game.found).length)}
            onAgain={restartExtra}
            onHome={goHome}
          />
        ) : (
          <DailyDialog
            level={level}
            won={status === 'won'}
            found={Object.keys(game.found).length}
            total={level.words.length}
            streak={progress.daily.streak}
            onAgain={restartExtra}
            onHome={goHome}
          />
        )
      )}

      {!extra && modal === 'timeout' && game && (
        <TimeoutDialog
          level={level}
          missing={level.words.length - Object.keys(game.found).length}
          onRetry={() => play(index, true)}
          onHome={goHome}
        />
      )}

      {!extra && modal === 'won' && game && (
        <WonDialog
          level={level}
          timeLeft={game.timeLeft}
          stars={progress.stars[level.id]}
          timed={options.timed}
          next={index + 1 < levels.length ? index + 2 : undefined}
          onNext={() => play(index + 1)}
          onLevels={() => setStack(['home', 'levels'])}
          onHome={goHome}
        />
      )}
    </main>
    </OutfitProvider>
  )
}
