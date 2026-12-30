import { DEFAULT_SIZE, DIFFICULTIES, levels, type LevelDef } from '../data/levels'
import { clean, line, spell, type Game } from './board'
import { dayNumber, nextDay } from './day'
import { DEFAULT_OUTFIT, OUTFITS } from '../data/outfits'
import { CHESTS, GOLDEN_CARDS, chapterCard, type ChestDef } from '../data/chests'
import { chapterOf, isChief } from '../data/chapters'

export type Progress = {
  /** Os níveis são guardados pelo id, por isso a lista pode mudar de ordem ou crescer. */
  current: string
  completed: string[]
  boards: Record<string, Game>
  /** Estrelas por nível (1 a 3), ganhas na primeira vez que o nível é concluído. */
  stars: Record<string, number>
  /** Melhor pontuação do modo Desafio. */
  best: number
  /** Último dia em que o Diário foi resolvido e quantos dias seguidos. */
  daily: { date: string; streak: number }
  /** Roupa escolhida para o Peregrino (ver src/data/outfits.ts). */
  outfit: string
  /** Moedas: as estrelas, os dias do Diário e os baús pagam em moedas. */
  coins: number
  /** Cartões de versículo: 'nivel:<id>', 'dia:<data>:<id>' e os dourados. */
  cards: string[]
  /** Baús da Aventura já abertos (ver src/data/chests.ts). */
  chests: string[]
  /** Dicas ganhas em baús, que entram no próximo tabuleiro novo. */
  bonusHints: number
  /** Soma do Modo Escola: tabuleiros, palavras, dicas e perguntas. */
  school: SchoolSession
}

/** O que o professor vê no fim de uma aula. */
export type SchoolSession = {
  boards: number
  words: number
  hints: number
  asked: number
  right: number
}

export const newSchoolSession = (): SchoolSession => ({
  boards: 0,
  words: 0,
  hints: 0,
  asked: 0,
  right: 0,
})

/** Cada estrela nova paga dez moedas; cada dia do Diário paga cinco. */
export const COINS_PER_STAR = 10
export const COINS_PER_DAY = 5
/** Quanto custa comprar uma dica quando já não há nenhuma. */
export const HINT_PRICE = 20

export const levelCard = (id: string) => `nivel:${id}`
/** O cartão do Diário guarda o dia e a história que saiu nesse dia. */
export const dayCard = (date: string, levelId: string) => `dia:${date}:${levelId}`

/** Separa um cartão do Diário nas duas partes. Cartões antigos vêm só com o dia. */
export function readDayCard(id: string): { date: string; levelId?: string } | null {
  const match = /^dia:(\d{4}-\d{2}-\d{2})(?::([a-z0-9-]+))?$/.exec(id)
  if (!match) return null
  return { date: match[1], levelId: match[2] }
}

/**
 * O cartão do dia, antes de as histórias serem 40, mostrava a história pela
 * posição (`levels[dayNumber(data) % 15]`). Serve para ler os que já estão guardados.
 */
const legacyDayLevel = (date: string) =>
  LEGACY_ORDER[((dayNumber(date) % LEGACY_ORDER.length) + LEGACY_ORDER.length) % LEGACY_ORDER.length]

const withCard = (cards: string[], id: string) => (cards.includes(id) ? cards : [...cards, id])

export type BoardStatus = 'playing' | 'won' | 'timeout'

const KEY = 'biblico-v3-progress'
const LEGACY_KEYS = ['biblico-v2-progress', 'biblico-v1']

/** Ordem dos níveis quando o progresso era guardado pelo número. Não mexer. */
const LEGACY_ORDER = [
  'jardim-do-eden',
  'arca-de-noe',
  'david-e-golias',
  'jose-no-egipto',
  'mar-vermelho',
  'jerico',
  'rainha-ester',
  'daniel-e-os-leoes',
  'jonas-e-o-peixe',
  'noite-em-belem',
  'baptismo-de-jesus',
  'grande-pesca',
  'paes-e-peixes',
  'zaqueu',
  'tumulo-vazio',
]

/** Quantas palavras da lista já foram encontradas (a bónus não conta). */
export const foundWords = (level: LevelDef, game: Game) =>
  level.words.filter((_, i) => game.found[i] !== undefined).length

export function boardStatus(level: LevelDef, game: Game): BoardStatus {
  if (level.words.every((_, i) => game.found[i] !== undefined)) return 'won'
  return game.timeLeft > 0 ? 'playing' : 'timeout'
}

/** Tabuleiro a meio, se houver: é o único que vale a pena retomar ou guardar. */
export function openBoard(progress: Progress, level: LevelDef): Game | undefined {
  const game = progress.boards[level.id]
  return game && boardStatus(level, game) === 'playing' ? game : undefined
}

export function isUnlocked(progress: Progress, index: number, list = levels): boolean {
  return (
    index === 0 ||
    progress.completed.includes(list[index].id) ||
    progress.completed.includes(list[index - 1].id)
  )
}

/** Posição do primeiro nível por concluir, ou -1 se já não falta nenhum. */
export const firstPending = (progress: Progress, list = levels) =>
  list.findIndex((level) => !progress.completed.includes(level.id))

export const emptyProgress = (list = levels): Progress => ({
  current: list[0].id,
  completed: [],
  boards: {},
  stars: {},
  best: 0,
  daily: { date: '', streak: 0 },
  outfit: DEFAULT_OUTFIT.id,
  coins: 0,
  cards: [],
  chests: [],
  bonusHints: 0,
  school: newSchoolSession(),
})

/** Soma das estrelas ganhas em todos os níveis. */
export const totalStars = (progress: Progress) =>
  Object.values(progress.stars).reduce((sum, value) => sum + value, 0)

/** Roupas já desbloqueadas, pela ordem da lista. */
export const unlockedOutfits = (progress: Progress) =>
  OUTFITS.filter((outfit) => totalStars(progress) >= outfit.stars)

/**
 * Estrelas de um nível concluído: três sem gastar dicas e com metade do tempo,
 * duas se só gastou uma dica ou acabou com pouco tempo, uma por concluir.
 */
export function starsFor(level: LevelDef, game: Game, timed = true): number {
  const used = DIFFICULTIES[level.difficulty].hints - game.hints
  // Sem cronómetro só contam as dicas.
  if (!timed) return used === 0 ? 3 : used === 1 ? 2 : 1
  const left = game.timeLeft / Math.max(1, game.totalTime)
  if (used === 0 && left >= 0.5) return 3
  if (used === 0 || (used === 1 && left >= 0.5)) return 2
  return 1
}

// ---- Mudanças durante o jogo -------------------------------------------------------------

function updateBoard(progress: Progress, id: string, change: (game: Game) => Game): Progress {
  const game = progress.boards[id]
  return game ? { ...progress, boards: { ...progress.boards, [id]: change(game) } } : progress
}

export const startBoard = (progress: Progress, id: string, game: Game): Progress => ({
  ...progress,
  current: id,
  boards: { ...progress.boards, [id]: game },
})

export const passSecond = (progress: Progress, id: string) =>
  updateBoard(progress, id, (game) => ({ ...game, timeLeft: Math.max(0, game.timeLeft - 1) }))

/** Uma dica repetida, quando todas as palavras que faltam já a tiveram, não se paga. */
export const spendHint = (progress: Progress, id: string, word: number) =>
  updateBoard(progress, id, (game) =>
    game.hinted.includes(word)
      ? game
      : { ...game, hints: game.hints - 1, hinted: [...game.hinted, word] }
  )

export function markFound(
  progress: Progress,
  level: LevelDef,
  word: number,
  path: number[],
  timed = true
): Progress {
  const bonus = word >= level.words.length
  const next = updateBoard(progress, level.id, (game) => ({
    ...game,
    found: { ...game.found, [word]: path },
    // A palavra bónus paga-se com uma dica.
    hints: bonus ? game.hints + 1 : game.hints,
  }))
  const game = next.boards[level.id]
  const done = game && boardStatus(level, game) === 'won'
  if (!done || !game) return next
  const antes = next.stars[level.id] ?? 0
  const stars = Math.max(antes, starsFor(level, game, timed))
  // O chefe do capítulo entrega também o cartão dourado desse capítulo.
  const chapter = isChief(level.id) ? chapterOf(level.id) : undefined
  const dourado = chapter ? chapterCard(chapter.id) : undefined
  return {
    ...next,
    completed: next.completed.includes(level.id)
      ? next.completed
      : [...next.completed, level.id],
    stars: { ...next.stars, [level.id]: stars },
    // Só as estrelas novas se pagam.
    coins: next.coins + (stars - antes) * COINS_PER_STAR,
    cards: withCard(
      dourado ? withCard(next.cards, dourado.id) : next.cards,
      levelCard(level.id)
    ),
  }
}

/** Marca o Diário de um dia e conta os dias seguidos. Repetir o mesmo dia não soma. */
export function markDaily(progress: Progress, date: string, levelId: string): Progress {
  if (progress.daily.date === date) return progress
  const seguido = progress.daily.date !== '' && nextDay(progress.daily.date) === date
  return {
    ...progress,
    daily: { date, streak: seguido ? progress.daily.streak + 1 : 1 },
    coins: progress.coins + COINS_PER_DAY,
    cards: withCard(progress.cards, dayCard(date, levelId)),
  }
}

// ---- Baús da Aventura (ver src/data/chests.ts) -------------------------------------------

export type ChestStatus = 'fechado' | 'pronto' | 'aberto'

/** As etapas daquele baú estão concluídas? */
const chestEarned = (progress: Progress, chest: ChestDef) =>
  levels.slice(0, chest.after).every((level) => progress.completed.includes(level.id))

export function chestStatus(progress: Progress, chest: ChestDef): ChestStatus {
  if (progress.chests.includes(chest.id)) return 'aberto'
  return chestEarned(progress, chest) ? 'pronto' : 'fechado'
}

/** Abre um baú que já foi ganho e entrega o prémio. Repetir não dá nada. */
export function openChest(progress: Progress, chest: ChestDef): Progress {
  if (chestStatus(progress, chest) !== 'pronto') return progress
  const base: Progress = { ...progress, chests: [...progress.chests, chest.id] }
  const { prize } = chest
  if (prize.kind === 'moedas') return { ...base, coins: base.coins + prize.amount }
  if (prize.kind === 'dicas')
    return { ...base, bonusHints: Math.min(99, base.bonusHints + prize.amount) }
  return { ...base, cards: withCard(base.cards, prize.card) }
}

/** Compra uma dica com moedas. Sem moedas que cheguem, fica tudo como estava. */
export function buyHint(progress: Progress, id: string): Progress {
  const game = progress.boards[id]
  if (!game || progress.coins < HINT_PRICE) return progress
  return {
    ...progress,
    coins: progress.coins - HINT_PRICE,
    boards: { ...progress.boards, [id]: { ...game, hints: game.hints + 1 } },
  }
}

/** Soma um tabuleiro do Modo Escola, com a resposta do jogador. */
export function markSchool(
  progress: Progress,
  result: { words: number; hints: number; right: boolean }
): Progress {
  const aula = progress.school
  return {
    ...progress,
    school: {
      boards: aula.boards + 1,
      words: aula.words + result.words,
      hints: aula.hints + result.hints,
      asked: aula.asked + 1,
      right: aula.right + (result.right ? 1 : 0),
    },
  }
}

/** Começa uma aula nova. O progresso dos níveis não é tocado. */
export const resetSchool = (progress: Progress): Progress => ({
  ...progress,
  school: newSchoolSession(),
})

/** Gasta moedas à parte do tabuleiro (Desafio e Diário não guardam tabuleiro). */
export const payCoins = (progress: Progress, amount: number): Progress =>
  amount > progress.coins ? progress : { ...progress, coins: progress.coins - amount }

// ---- Guardar e ler -----------------------------------------------------------------------

const ends = (path: number[]) => [path[0], path[path.length - 1]]

/** Forma guardada: só os tabuleiros a meio, e de cada palavra só as duas pontas. */
export function serialize(progress: Progress, list = levels) {
  const boards: Record<string, unknown> = {}
  for (const level of list) {
    const game = openBoard(progress, level)
    if (!game) continue
    boards[level.id] = {
      ...game,
      letters: game.letters.join(''),
      paths: game.paths.map(ends),
      bonus: game.bonus.length ? ends(game.bonus) : null,
      found: Object.fromEntries(Object.entries(game.found).map(([w, path]) => [w, ends(path)])),
    }
  }
  return {
    version: 3,
    current: progress.current,
    completed: progress.completed,
    stars: progress.stars,
    best: progress.best,
    daily: progress.daily,
    outfit: progress.outfit,
    coins: progress.coins,
    cards: progress.cards,
    chests: progress.chests,
    bonusHints: progress.bonusHints,
    school: progress.school,
    boards,
  }
}

type Raw = Record<string, unknown>
const isObject = (value: unknown): value is Raw =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isWhole = (value: unknown, min: number, max: number): value is number =>
  Number.isInteger(value) && (value as number) >= min && (value as number) <= max

/** Lê um tabuleiro guardado. Se estiver estragado, ou as palavras do nível tiverem mudado, null. */
function parseBoard(level: LevelDef, raw: unknown): Game | null {
  // O tamanho guardado manda: quem começou um tabuleiro de 10×10 antes de o nível
  // crescer para 12×12 continua a jogá-lo como estava.
  const esperado = level.size ?? DEFAULT_SIZE
  if (!isObject(raw)) return null
  const size = isWhole(raw.size, 6, 16) ? raw.size : esperado
  const cells = size * size
  const words = level.words.map(clean)
  if (typeof raw.letters !== 'string' || !/^[A-Z]+$/.test(raw.letters)) return null
  if (raw.letters.length !== cells) return null
  const letters = [...raw.letters]

  const toPath = (value: unknown): number[] =>
    Array.isArray(value) && value.length === 2 && value.every((i) => isWhole(i, 0, cells - 1))
      ? line(value[0], value[1], size)
      : []

  if (!Array.isArray(raw.paths)) return null
  const saved: unknown[] = raw.paths
  const paths = words.map((_, i) => toPath(saved[i]))
  if (paths.some((path, i) => spell(letters, path) !== words[i])) return null

  // Casas da palavra bónus, para a reconhecer quando for marcada.
  const bonusPath =
    level.bonus &&
    Array.isArray(raw.bonus) &&
    raw.bonus.length === 2 &&
    raw.bonus.every((i) => isWhole(i, 0, cells - 1))
      ? line(raw.bonus[0], raw.bonus[1], size)
      : []
  // Se as casas guardadas já não dizem a palavra bónus, o tabuleiro fica sem bónus.
  const bonus = level.bonus && spell(letters, bonusPath) === clean(level.bonus) ? bonusPath : []

  const found: Record<number, number[]> = {}
  const bonusWord = level.bonus ? clean(level.bonus) : ''
  for (const [key, value] of Object.entries(isObject(raw.found) ? raw.found : {})) {
    const path = toPath(value)
    const readings = [spell(letters, path), spell(letters, [...path].reverse())]
    const index = Number(key)
    const esperada = index === words.length ? bonusWord : words[index]
    if (path.length && esperada && readings.includes(esperada)) found[index] = path
  }

  if (!isWhole(raw.totalTime, 1, 86400) || !isWhole(raw.timeLeft, 1, raw.totalTime)) return null
  const game: Game = {
    size,
    letters,
    paths,
    found,
    hinted: Array.isArray(raw.hinted)
      ? raw.hinted.filter((i) => isWhole(i, 0, words.length - 1))
      : [],
    hints: isWhole(raw.hints, 0, DIFFICULTIES[level.difficulty].hints) ? raw.hints : 0,
    timeLeft: raw.timeLeft,
    totalTime: raw.totalTime,
    bonus,
  }
  return boardStatus(level, game) === 'playing' ? game : null
}

/** Aproveita tudo o que estiver bom. Um tabuleiro estragado nunca leva os níveis concluídos. */
export function parseProgress(raw: unknown, list = levels): Progress | null {
  if (!isObject(raw) || raw.version !== 3) return null
  const done: unknown[] = Array.isArray(raw.completed) ? raw.completed : []
  const progress: Progress = {
    ...emptyProgress(list),
    completed: list.map((level) => level.id).filter((id) => done.includes(id)),
  }
  const stars: Record<string, number> = {}
  for (const level of list) {
    const value = isObject(raw.stars) ? raw.stars[level.id] : undefined
    if (isWhole(value, 1, 3)) stars[level.id] = value
  }
  progress.stars = stars
  progress.best = isWhole(raw.best, 0, 9999) ? raw.best : 0
  progress.outfit = OUTFITS.some((outfit) => outfit.id === raw.outfit)
    ? String(raw.outfit)
    : DEFAULT_OUTFIT.id
  // Quem já jogava antes das moedas recebe-as pelas estrelas que tem.
  const guardadas = isWhole(raw.coins, 0, 100_000_000) ? raw.coins : null
  progress.coins =
    guardadas ??
    progress.completed.reduce((sum, id) => sum + (stars[id] ?? 0) * COINS_PER_STAR, 0)
  const validCard = (id: unknown): id is string =>
    typeof id === 'string' &&
    (list.some((level) => levelCard(level.id) === id) ||
      readDayCard(id) !== null ||
      GOLDEN_CARDS.some((card) => card.id === id))
  // Os cartões antigos do Diário só tinham o dia: completa-se com a história dessa altura.
  const cards = (Array.isArray(raw.cards) ? raw.cards.filter(validCard) : []).map((id) => {
    const dia = readDayCard(id)
    if (!dia || dia.levelId) return id
    return dayCard(dia.date, legacyDayLevel(dia.date))
  })
  // Os níveis concluídos dão sempre o cartão, mesmo que o guardado se tenha perdido.
  for (const id of progress.completed) cards.push(levelCard(id))
  progress.cards = [...new Set(cards)]
  const abertos: unknown[] = Array.isArray(raw.chests) ? raw.chests : []
  progress.chests = CHESTS.map((chest) => chest.id).filter((id) => abertos.includes(id))
  progress.bonusHints = isWhole(raw.bonusHints, 0, 99) ? raw.bonusHints : 0
  const aula = isObject(raw.school) ? raw.school : {}
  const conta = (value: unknown) => (isWhole(value, 0, 1_000_000) ? value : 0)
  progress.school = {
    boards: conta(aula.boards),
    words: conta(aula.words),
    hints: conta(aula.hints),
    asked: conta(aula.asked),
    right: conta(aula.right),
  }

  const daily = isObject(raw.daily) ? raw.daily : {}
  progress.daily = {
    date: typeof daily.date === 'string' ? daily.date : '',
    streak: isWhole(daily.streak, 0, 100000) ? daily.streak : 0,
  }
  const saved = isObject(raw.boards) ? raw.boards : {}
  for (const level of list) {
    const game = parseBoard(level, saved[level.id])
    if (game) progress.boards[level.id] = game
  }
  const current = list.findIndex((level) => level.id === raw.current)
  // A história guardada manda se estiver aberta; um tabuleiro a meio também conta,
  // mesmo que a ordem nova a tenha deixado para trás.
  const aberta =
    current >= 0 && (isUnlocked(progress, current, list) || progress.boards[list[current].id])
  const index = aberta ? current : firstPending(progress, list)
  progress.current = list[Math.max(0, index)].id
  return progress
}

/** Converte o progresso das primeiras versões, guardado pelo número do nível. */
function parseLegacy(raw: unknown): Progress | null {
  if (!isObject(raw) || !isObject(raw.boards)) return null
  const shorten = (path: unknown) => (Array.isArray(path) ? ends(path) : null)
  const boards: Raw = {}
  for (const [index, board] of Object.entries(raw.boards)) {
    if (!isObject(board) || !Array.isArray(board.letters) || !Array.isArray(board.paths)) continue
    boards[LEGACY_ORDER[Number(index)]] = {
      ...board,
      size: 10,
      letters: board.letters.join(''),
      paths: board.paths.map(shorten),
      found: Object.fromEntries(
        Object.entries(isObject(board.found) ? board.found : {}).map(([w, path]) => [w, shorten(path)])
      ),
    }
  }
  const done: unknown[] = Array.isArray(raw.completed) ? raw.completed : []
  return parseProgress({
    version: 3,
    current: LEGACY_ORDER[Number(raw.current)],
    completed: done.map((index) => LEGACY_ORDER[Number(index)]),
    boards,
  })
}

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

export function loadProgress(): Progress {
  const saved = parseProgress(read(KEY))
  if (saved) return saved
  for (const key of LEGACY_KEYS) {
    const legacy = parseLegacy(read(key))
    if (legacy) return legacy
  }
  return emptyProgress()
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(serialize(progress)))
  } catch {
    /* sem espaço ou sem permissão: o jogo continua, só não fica guardado */
  }
}
