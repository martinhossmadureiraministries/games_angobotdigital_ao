import { describe, expect, test } from 'vitest'
import { DIFFICULTIES, levels, type LevelDef } from '../data/levels'
import { BLOCKED } from './blocklist'
import {
  clean,
  findBlocked,
  generateBoard,
  isBonus,
  line,
  matchWord,
  snapLine,
  spell,
  type Game,
} from './board'

/** Acaso que se repete: a mesma semente dá sempre os mesmos tabuleiros. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const level = (words: string[], extra: Partial<LevelDef> = {}): LevelDef => ({
  ...levels[0],
  words,
  ...extra,
})

describe('gerar o tabuleiro', () => {
  test.each(levels)('$name: as palavras ficam todas legíveis nas direcções permitidas', (def) => {
    const random = seeded(1)
    const { dirCount } = DIFFICULTIES[def.difficulty]
    const size = def.size ?? 10
    const allowed = ['1,0', '0,1', '1,1', '1,-1', '-1,0', '0,-1', '-1,1', '-1,-1']
    for (let i = 0; i < 40; i++) {
      const game = generateBoard(def, 100, undefined, random)
      expect(game.size).toBe(size)
      expect(game.letters.join('')).toMatch(new RegExp(`^[A-Z]{${size * size}}$`))
      game.paths.forEach((path, w) => {
        expect(spell(game.letters, path)).toBe(clean(def.words[w]))
        const dx = Math.sign((path.at(-1)! % size) - (path[0] % size))
        const dy = Math.sign(Math.floor(path.at(-1)! / size) - Math.floor(path[0] / size))
        expect(allowed.slice(0, dirCount)).toContain(`${dx},${dy}`)
      })
    }
  })

  test('não forma palavras proibidas com as letras soltas', () => {
    const random = seeded(2)
    const def = levels.find((l) => l.id === 'daniel-e-os-leoes')!
    for (let i = 0; i < 300; i++) {
      const { letters, paths, size } = generateBoard(def, 100, undefined, random)
      const inWord = (cells: number[]) => paths.some((p) => cells.every((c) => p.includes(c)))
      expect(findBlocked(letters, size, inWord)).toBeNull()
    }
  })

  test('encontra uma palavra proibida em qualquer direcção', () => {
    const word = BLOCKED[0]
    for (const [from, to] of [
      [0, word.length - 1],
      [word.length - 1, 0],
      [0, (word.length - 1) * 11],
      [(word.length - 1) * 10, 0],
    ]) {
      const letters = Array<string>(100).fill('Z')
      const cells = line(from, to, 10)
      cells.forEach((cell, i) => (letters[cell] = word[i]))
      expect(findBlocked(letters, 10)).toEqual(cells)
    }
  })

  test('um tabuleiro novo muda as palavras de sítio', () => {
    const random = seeded(3)
    let last = generateBoard(levels[0], 100, undefined, random)
    for (let i = 0; i < 50; i++) {
      const next = generateBoard(levels[0], 100, last.paths, random)
      const same = next.paths.filter((path, w) => path.join() === last.paths[w].join())
      expect(same.length).toBeLessThanOrEqual(1)
      last = next
    }
  })

  test('avisa logo quando uma palavra não cabe', () => {
    expect(() => generateBoard(level(['RESSURREIÇÃO']), 100)).toThrow(
      'RESSURREICAO tem 12 letras e não cabe num tabuleiro de 10 por 10'
    )
    const crowded = level(['ABC', 'DEF', 'GHI', 'JKL'], { size: 3 })
    expect(() => generateBoard(crowded, 100)).toThrow('não cabem juntas')
  })

  test('aceita tabuleiros de outros tamanhos', () => {
    const game = generateBoard(level(['RESSURREIÇÃO', 'PÁSCOA'], { size: 12 }), 100)
    expect(game.letters).toHaveLength(144)
    expect(spell(game.letters, game.paths[0])).toBe('RESSURREICAO')
  })
})

describe('marcar com o dedo', () => {
  test('segue as oito direcções', () => {
    expect(snapLine(44, 3, 0, 10)).toEqual([44, 45, 46, 47])
    expect(snapLine(44, -2, 0, 10)).toEqual([44, 43, 42])
    expect(snapLine(44, 0, 2, 10)).toEqual([44, 54, 64])
    expect(snapLine(44, 2, -2, 10)).toEqual([44, 35, 26])
    expect(snapLine(44, -2, 2, 10)).toEqual([44, 53, 62])
  })

  test('perdoa quem acaba ao lado da última letra', () => {
    expect(snapLine(0, 5, 0.6, 10)).toEqual([0, 1, 2, 3, 4, 5])
    expect(snapLine(0, 5, -0.6, 10)).toEqual([0, 1, 2, 3, 4, 5])
    expect(snapLine(0, 4.6, 5.3, 10)).toEqual([0, 11, 22, 33, 44, 55])
    // 27 graus: mais perto da diagonal (45) do que da horizontal (0).
    expect(snapLine(44, 2, 1, 10)).toEqual([44, 55, 66])
  })

  test('não sai do tabuleiro', () => {
    expect(snapLine(7, 20, 1, 10)).toEqual([7, 8, 9])
    expect(snapLine(81, -9, 9, 10)).toEqual([81, 90])
    expect(snapLine(0, 0.2, 0.3, 10)).toEqual([0])
  })
})

describe('reconhecer a palavra marcada', () => {
  const words = ['AMOR', 'ROMA', 'PÃO']
  const game: Game = {
    size: 4,
    letters: [...'AMORROMAPAOXPAOX'],
    paths: [line(0, 3, 4), line(4, 7, 4), line(8, 10, 4)],
    found: {},
    hinted: [],
    hints: 3,
    timeLeft: 60,
    totalTime: 60,
    bonus: [],
  }

  test('distingue AMOR de ROMA pelo sítio, também ao contrário', () => {
    expect(matchWord(words, game, line(0, 3, 4))).toBe(0)
    expect(matchWord(words, game, line(4, 7, 4))).toBe(1)
    expect(matchWord(words, game, line(3, 0, 4))).toBe(0)
    expect(matchWord(words, game, line(7, 4, 4))).toBe(1)
  })

  test('nunca deixa uma delas por encontrar', () => {
    const half = { ...game, found: { 1: line(4, 7, 4) } }
    expect(matchWord(words, half, line(4, 7, 4))).toBe(0)
  })

  test('aceita a palavra se ela aparecer por acaso noutro sítio', () => {
    expect(matchWord(words, game, line(12, 14, 4))).toBe(2)
  })

  test('recusa o resto', () => {
    expect(matchWord(words, game, line(0, 2, 4))).toBe(-1)
  })
})

test('a palavra bónus fica escondida fora das palavras da lista', () => {
  // A bónus nem sempre cabe (pode fechar palavras proibidas com as vizinhas),
  // mas quando cabe tem de estar certa e fora do caminho das outras.
  for (const level of levels) {
    const bónus = clean(level.bonus ?? '')
    let colocadas = 0
    for (let semente = 1; semente <= 12; semente++) {
      const board = generateBoard(level, 100, undefined, seeded(semente))
      if (!board.bonus.length) continue
      colocadas++
      expect(spell(board.letters, board.bonus)).toBe(bónus)
      for (const path of board.paths) {
        expect(board.bonus.some((cell) => path.includes(cell))).toBe(false)
      }
      expect(isBonus(board, board.bonus)).toBe(true)
      expect(isBonus(board, [...board.bonus].reverse())).toBe(true)
    }
    expect(colocadas).toBeGreaterThanOrEqual(9)
  }
})
