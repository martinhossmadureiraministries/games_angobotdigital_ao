import { expect, test } from 'vitest'
import { emptyProgress } from './progress'
import { schoolSummary } from './school'

test('o resumo diz a história, o tabuleiro e os números da aula', () => {
  const progress = {
    ...emptyProgress(),
    school: { boards: 2, words: 16, hints: 1, asked: 2, right: 1 },
  }
  const texto = schoolSummary(progress, {
    levelId: 'arca-de-noe',
    words: 8,
    total: 8,
    hints: 1,
    right: true,
  })
  expect(texto).toContain('Caça-Palavras Bíblico — Modo Escola')
  expect(texto).toContain('A Arca de Noé (2 de 15)')
  expect(texto).toContain('Palavras: 8 de 8 · Dicas: 1 · Pergunta: certa')
  expect(texto).toContain('Na aula: 2 tabuleiros · 16 palavras · 1 dica · 1 de 2 perguntas certas')
  expect(texto).toContain('AngoBot Digital AO')
})

test('sem tabuleiros, o resumo di-lo em vez de mostrar zeros', () => {
  const texto = schoolSummary(emptyProgress())
  expect(texto).toContain('Ainda não há tabuleiros nesta aula.')
  expect(texto).not.toContain('Na aula: 0')
})
