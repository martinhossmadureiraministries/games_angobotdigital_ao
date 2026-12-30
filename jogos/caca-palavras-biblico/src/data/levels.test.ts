import { expect, test } from 'vitest'
import { clean } from '../utils/board'
import { DEFAULT_SIZE, levels, storyImage } from './levels'

test('cada nível tem um id próprio', () => {
  const ids = levels.map((level) => level.id)
  expect(new Set(ids).size).toBe(ids.length)
})

test.each(levels)('$name está completo e cabe no tabuleiro', (level) => {
  const words = level.words.map(clean)
  expect(storyImage(level), 'falta a imagem em src/assets/historias').toBeTruthy()
  expect(level.verse).not.toBe('')
  expect(level.ref).not.toBe('')
  expect(new Set(words).size, 'há palavras repetidas').toBe(words.length)
  for (const word of words) {
    // Duas letras não chegam: um deslize tão curto conta como toque (ver Board.tsx).
    expect(word).toMatch(/^[A-Z]{3,}$/)
    expect(word.length).toBeLessThanOrEqual(level.size ?? DEFAULT_SIZE)
  }
})

test('cada palavra bónus não está na lista e cabe no tabuleiro', () => {
  for (const level of levels) {
    if (!level.bonus) continue
    const limpa = clean(level.bonus)
    expect(limpa).toMatch(/^[A-Z]+$/)
    expect(level.words.map(clean)).not.toContain(limpa)
    expect(limpa.length).toBeGreaterThanOrEqual(3)
    expect(limpa.length).toBeLessThanOrEqual(level.size ?? 10)
  }
})
