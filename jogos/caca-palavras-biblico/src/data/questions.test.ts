import { describe, expect, test } from 'vitest'
import { levels } from './levels'
import { QUESTIONS, questionFor } from './questions'

describe('perguntas da escola', () => {
  test('cada história tem uma pergunta com três respostas diferentes', () => {
    for (const level of levels) {
      const pergunta = questionFor(level.id)
      expect(pergunta, `falta a pergunta de ${level.id}`).toBeTruthy()
      expect(pergunta.options).toHaveLength(3)
      expect(new Set(pergunta.options).size).toBe(3)
      expect(pergunta.ask.trim().endsWith('?')).toBe(true)
      expect(pergunta.options.every((opcao) => opcao.trim().length > 1)).toBe(true)
      expect(pergunta.right).toBeGreaterThanOrEqual(0)
      expect(pergunta.right).toBeLessThan(3)
    }
  })

  test('não sobram perguntas de histórias que já não existem', () => {
    const ids = new Set(levels.map((level) => level.id))
    expect(Object.keys(QUESTIONS).filter((id) => !ids.has(id))).toEqual([])
  })

  test('a resposta certa não é sempre a mesma letra', () => {
    const posicoes = new Set(levels.map((level) => QUESTIONS[level.id].right))
    expect(posicoes.size).toBeGreaterThan(1)
  })
})
