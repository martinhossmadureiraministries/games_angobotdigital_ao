import { levels } from '../data/levels'
import type { Progress } from './progress'

/** Dados do último tabuleiro, para o resumo. */
export type LastBoard = {
  levelId: string
  words: number
  total: number
  hints: number
  right: boolean
}

/**
 * O resumo da aula em texto simples, para o professor.
 * Serve para o botão de partilhar e para se poder copiar à mão.
 */
export function schoolSummary(progress: Progress, last?: LastBoard): string {
  const linhas = ['Caça-Palavras Bíblico — Modo Escola']
  if (last) {
    const posicao = levels.findIndex((level) => level.id === last.levelId) + 1
    const nome = levels[posicao - 1]?.name ?? last.levelId
    linhas.push(
      `História: ${nome} (${posicao} de ${levels.length})`,
      `Palavras: ${last.words} de ${last.total} · Dicas: ${last.hints} · Pergunta: ${
        last.right ? 'certa' : 'errada'
      }`,
      ''
    )
  }
  const aula = progress.school
  if (aula.boards === 0) {
    linhas.push('Ainda não há tabuleiros nesta aula.')
  } else {
    linhas.push(
      `Na aula: ${aula.boards} ${aula.boards === 1 ? 'tabuleiro' : 'tabuleiros'} · ${
        aula.words
      } palavras · ${aula.hints} ${aula.hints === 1 ? 'dica' : 'dicas'} · ${aula.right} de ${
        aula.asked
      } perguntas certas`
    )
  }
  linhas.push('AngoBot Digital AO · Cuito, Bié, Angola')
  return linhas.join('\n')
}
