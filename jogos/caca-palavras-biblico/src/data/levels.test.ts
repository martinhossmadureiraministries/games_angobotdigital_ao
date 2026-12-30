import { expect, test } from 'vitest'
import { clean } from '../utils/board'
import { chapterCard } from './chests'
import { CHAPTERS, chapterOf, chapterViews, isChief } from './chapters'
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

test('são 40 histórias, pela ordem bíblica, da Criação a Pentecostes', () => {
  expect(levels).toHaveLength(40)
  expect(levels[0].id).toBe('criacao')
  expect(levels.at(-1)!.id).toBe('pentecostes')
})

test('os seis capítulos cobrem as 40 histórias, pela ordem do caminho', () => {
  const vistas = chapterViews()
  expect(vistas.map((chapter) => chapter.count)).toEqual([8, 6, 7, 4, 8, 7])
  expect(vistas.map((chapter) => chapter.name)).toEqual([
    'Origens',
    'Egipto e deserto',
    'Juízes e reis',
    'Profetas e exílio',
    'Nascimento e milagres',
    'Caminho e vitória',
  ])
  expect(vistas.flatMap((chapter) => chapter.levels.map((level) => level.id))).toEqual(
    levels.map((level) => level.id)
  )
  for (const chapter of vistas) {
    expect(chapter.chief.id).toBe(chapter.levels.at(-1)!.id)
    expect(isChief(chapter.chief.id)).toBe(true)
    expect(chapterCard(chapter.id), `falta o cartão dourado de ${chapter.id}`).toBeTruthy()
  }
  expect(CHAPTERS.reduce((sum, chapter) => sum + chapter.count, 0)).toBe(40)
  // Só o último de cada capítulo é chefe: seis ao todo.
  expect(levels.filter((level) => isChief(level.id))).toHaveLength(6)
  expect(chapterOf('criacao')?.id).toBe('origens')
  expect(chapterOf('pentecostes')?.id).toBe('caminho')
})

test('o tabuleiro cresce de 10 para 12 e para 14 casas', () => {
  const esperado = (i: number) => (i < 15 ? 10 : i < 30 ? 12 : 14)
  const fora = levels.filter((level, i) => level.size !== esperado(i))
  // Só Os dez mandamentos foge à regra: «MANDAMENTOS» não cabe em 10 casas.
  expect(fora.map((level) => level.id)).toEqual(['dez-mandamentos'])
  expect(levels.filter((level) => level.size === 10)).toHaveLength(14)
  expect(levels.filter((level) => level.size === 12)).toHaveLength(16)
  expect(levels.filter((level) => level.size === 14)).toHaveLength(10)
})
