import { DEFAULT_SIZE, DIFFICULTIES, type LevelDef } from '../data/levels'
import { BLOCKED } from './blocklist'

/** As casas do tabuleiro têm um número: 0 é o canto de cima à esquerda, linha a linha. */
export type Game = {
  size: number
  letters: string[]
  /** Casas de cada palavra, pela ordem da lista do nível. */
  paths: number[][]
  /** Palavras encontradas: posição na lista → casas marcadas. */
  found: Record<number, number[]>
  /** Palavras que já tiveram dica. */
  hinted: number[]
  hints: number
  timeLeft: number
  totalTime: number
  /** Casas da palavra bónus, escondida fora da lista. Vazio quando não há. */
  bonus: number[]
}

type Random = () => number

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const MAX_ATTEMPTS = 60

/** As fáceis usam só as primeiras (ver dirCount em DIFFICULTIES). */
const DIRECTIONS: [number, number][] = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
  [-1, 0],
  [0, -1],
  [-1, 1],
  [-1, -1],
]

export const clean = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')

const pick = (n: number, random: Random) => Math.floor(random() * n)

const reverse = (s: string) => [...s].reverse().join('')

function shuffle<T>(items: T[], random: Random): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = pick(i + 1, random)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/** Casas entre duas pontas em linha recta, ou só a primeira se não estiverem alinhadas. */
export function line(a: number, b: number, size: number): number[] {
  const dx = (b % size) - (a % size)
  const dy = Math.floor(b / size) - Math.floor(a / size)
  if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [a]
  const steps = Math.max(Math.abs(dx), Math.abs(dy)) + 1
  return Array.from({ length: steps }, (_, i) => a + i * (Math.sign(dx) + size * Math.sign(dy)))
}

/**
 * Casas que o jogador está a marcar quando arrasta. `dx` e `dy` são a distância do dedo ao
 * centro da primeira casa, medida em casas. Fica a direcção mais próxima das oito, por isso
 * o dedo não precisa de acabar exactamente em cima da última letra.
 */
export function snapLine(start: number, dx: number, dy: number, size: number): number[] {
  if (Math.hypot(dx, dy) < 0.5) return [start]
  const angle = (Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI) / 4
  const sx = Math.round(Math.cos(angle))
  const sy = Math.round(Math.sin(angle))
  const x = start % size
  const y = Math.floor(start / size)
  const reach = (Math.abs(dx * sx) + Math.abs(dy * sy)) / (Math.abs(sx) + Math.abs(sy))
  const room = (step: number, at: number) =>
    step > 0 ? size - 1 - at : step < 0 ? at : Infinity
  const steps = Math.min(Math.round(reach), room(sx, x), room(sy, y))
  return Array.from({ length: steps + 1 }, (_, i) => start + i * (sx + size * sy))
}

const sameEnds = (a?: number[], b?: number[]) => !!a && !!b && a[0] === b[0] && a.at(-1) === b.at(-1)

export const spell = (letters: string[], path: number[]) => path.map((i) => letters[i]).join('')

/** Posição, na lista do nível, da palavra que o jogador marcou, ou -1. */
export function matchWord(words: string[], game: Game, path: number[]): number {
  const text = spell(game.letters, path)
  const back = reverse(text)
  const same = words.flatMap((word, i) => ([text, back].includes(clean(word)) ? [i] : []))
  const missing = same.filter((i) => !game.found[i])
  // AMOR e ROMA têm as mesmas letras: conta primeiro a que está mesmo naquele sítio.
  const here = missing.find(
    (i) => sameEnds(game.paths[i], path) || sameEnds(game.paths[i], [...path].reverse())
  )
  return here ?? missing[0] ?? same[0] ?? -1
}

/** Casas da primeira palavra proibida que se consegue ler no tabuleiro, em qualquer direcção. */
export function findBlocked(
  letters: string[],
  size: number,
  ignore: (cells: number[]) => boolean = () => false
): number[] | null {
  for (let start = 0; start < letters.length; start++) {
    const x = start % size
    const y = Math.floor(start / size)
    for (const word of BLOCKED) {
      if (word[0] !== letters[start]) continue
      for (const [dx, dy] of DIRECTIONS) {
        const ex = x + dx * (word.length - 1)
        const ey = y + dy * (word.length - 1)
        if (ex < 0 || ex >= size || ey < 0 || ey >= size) continue
        const cells = line(start, ex + ey * size, size)
        if (spell(letters, cells) === word && !ignore(cells)) return cells
      }
    }
  }
  return null
}

/** Põe as palavras no tabuleiro. Devolve null se alguma não couber nesta tentativa. */
function placeWords(
  words: string[],
  size: number,
  dirCount: number,
  previous: number[][] | undefined,
  random: Random
) {
  const letters = Array<string>(size * size).fill('')
  const paths: number[][] = []
  const dirs = DIRECTIONS.slice(0, dirCount)
  const dirUsage = Array<number>(dirs.length).fill(0)

  // As mais compridas primeiro, com um pouco de acaso.
  const order = words
    .map((word, i) => ({ i, weight: word.length + (random() * 2.5 - 1.25) }))
    .sort((a, b) => b.weight - a.weight)

  for (const { i } of order) {
    const word = words[i]
    const end = word.length - 1
    // As direcções menos usadas primeiro, para as palavras não ficarem todas iguais.
    const dirOrder = shuffle([...dirs.keys()], random).sort((a, b) => dirUsage[a] - dirUsage[b])
    const starts = shuffle([...letters.keys()], random)
    let chosen: { path: number[]; dir: number } | null = null
    let repeated: { path: number[]; dir: number } | null = null

    search: for (const dir of dirOrder) {
      const [dx, dy] = dirs[dir]
      for (const start of starts) {
        const ex = (start % size) + dx * end
        const ey = Math.floor(start / size) + dy * end
        if (ex < 0 || ex >= size || ey < 0 || ey >= size) continue
        const path = Array.from(word, (_, j) => start + j * (dx + dy * size))
        if (path.some((cell, j) => letters[cell] && letters[cell] !== word[j])) continue
        if (sameEnds(path, previous?.[i])) {
          repeated ??= { path, dir }
          continue
        }
        chosen = { path, dir }
        break search
      }
    }

    const place = chosen ?? repeated
    if (!place) return null
    place.path.forEach((cell, j) => {
      letters[cell] = word[j]
    })
    paths[i] = place.path
    dirUsage[place.dir]++
  }
  return { letters, paths }
}

/** Enche as casas vazias, sem formar palavras proibidas. Devolve null se não conseguir. */
function fillGaps(
  board: { letters: string[]; paths: number[][] },
  words: string[],
  decoyBias: number,
  size: number,
  random: Random
): string[] | null {
  const pool = words.join('')
  const loose = () =>
    random() < decoyBias ? pool[pick(pool.length, random)] : ALPHABET[pick(26, random)]
  const letters = board.letters.map((letter) => letter || loose())
  // Uma palavra do nível pode conter uma proibida (por exemplo, DEPUTADO): essa fica.
  const insideWord = (cells: number[]) =>
    board.paths.some((path) => cells.every((cell) => path.includes(cell)))

  for (let i = 0; i < 200; i++) {
    const blocked = findBlocked(letters, size, insideWord)
    if (!blocked) return letters
    const free = blocked.filter((cell) => !board.letters[cell])
    if (!free.length) return null
    letters[free[pick(free.length, random)]] = loose()
  }
  return null
}

/**
 * Monta um tabuleiro novo. `previous` são as casas das palavras no tabuleiro anterior do mesmo
 * nível, para não ficarem nos mesmos sítios.
 */
/** Esconde a palavra bónus numa linha de casas que nenhuma palavra do nível usa. */
function placeBonus(
  letters: string[],
  paths: number[][],
  size: number,
  word: string,
  random: Random,
  livreDeProibidas: (letters: string[]) => boolean
): number[] {
  if (word.length < 3 || word.length > size) return []
  const usadas = new Set(paths.flat())
  const livre = (cell: number) => !usadas.has(cell)
  const comecos = shuffle([...Array(size * size).keys()], random)
  for (const start of comecos) {
    if (!livre(start)) continue
    const sy = Math.floor(start / size)
    const sx = start % size
    for (const [dy, dx] of shuffle([...DIRECTIONS], random)) {
      const cells: number[] = []
      for (let k = 0; k < word.length; k++) {
        const y = sy + dy * k
        const x = sx + dx * k
        if (y < 0 || y >= size || x < 0 || x >= size || !livre(y * size + x)) break
        cells.push(y * size + x)
      }
      if (cells.length === word.length) {
        const antes = cells.map((cell) => letters[cell])
        cells.forEach((cell, k) => {
          letters[cell] = word[k]
        })
        // A bónus não pode formar uma palavra proibida com as letras vizinhas.
        if (livreDeProibidas(letters)) return cells
        cells.forEach((cell, k) => {
          letters[cell] = antes[k]
        })
      }
    }
  }
  return []
}

/** A palavra bónus foi marcada nestas casas? */
export const isBonus = (game: Game, path: number[]) =>
  game.bonus.length > 0 &&
  (sameEnds(game.bonus, path) || sameEnds(game.bonus, [...path].reverse()))

export function generateBoard(
  level: LevelDef,
  totalTime: number,
  previous?: number[][],
  random: Random = Math.random
): Game {
  const size = level.size ?? DEFAULT_SIZE
  const { dirCount, hints, decoyBias } = DIFFICULTIES[level.difficulty]
  const words = level.words.map(clean)

  const tooLong = words.find((word) => word.length > size)
  if (tooLong) {
    throw new Error(
      `Nível "${level.name}": ${tooLong} tem ${tooLong.length} letras e não cabe num tabuleiro de ${size} por ${size}.`
    )
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const board = placeWords(words, size, dirCount, previous, random)
    if (!board) continue
    const unmoved = board.paths.filter((path, i) => sameEnds(path, previous?.[i])).length
    if (unmoved > 1 && attempt < MAX_ATTEMPTS / 2) continue
    const letters = fillGaps(board, words, decoyBias, size, random)
    if (!letters) continue
    // A bónus só fica se não formar nenhuma palavra proibida com as letras vizinhas.
    const dentroDePalavra = (cells: number[]) =>
      board.paths.some((path) => cells.every((cell) => path.includes(cell)))
    const bonus = level.bonus
      ? placeBonus(letters, board.paths, size, clean(level.bonus), random, (teste) =>
          !findBlocked(teste, size, dentroDePalavra)
        )
      : []
    return {
      size,
      letters,
      paths: board.paths,
      found: {},
      hinted: [],
      hints,
      timeLeft: totalTime,
      totalTime,
      bonus,
    }
  }
  throw new Error(
    `Nível "${level.name}": as palavras não cabem juntas num tabuleiro de ${size} por ${size}.`
  )
}
