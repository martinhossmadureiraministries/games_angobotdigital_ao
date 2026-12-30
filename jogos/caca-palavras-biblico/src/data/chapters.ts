import { levels, type LevelDef } from './levels'

/**
 * Os seis capítulos da Aventura, dentro da mesma lista de 40 etapas.
 *
 * O caminho é um só: o capítulo só muda a faixa que separa os grupos e a última
 * história de cada grupo, que é chefe — tem moldura dourada e dá um cartão
 * dourado (ver src/data/chests.ts).
 */
export interface ChapterDef {
  id: string
  name: string
  /** Quantas histórias tem o capítulo. */
  count: number
  /** Posição da primeira história na lista (0-based). */
  start: number
  /** Posição da última história, que é o chefe. */
  end: number
}

/** Os nomes e o tamanho de cada capítulo, pela ordem em que são contados. */
const BASE = [
  { id: 'origens', name: 'Origens', count: 8 },
  { id: 'egipto', name: 'Egipto e deserto', count: 6 },
  { id: 'reino', name: 'Juízes e reis', count: 7 },
  { id: 'exilio', name: 'Profetas e exílio', count: 4 },
  { id: 'milagres', name: 'Nascimento e milagres', count: 8 },
  { id: 'caminho', name: 'Caminho e vitória', count: 7 },
]

/** As posições de cada capítulo, calculadas a partir do tamanho dos anteriores. */
export const CHAPTERS: ChapterDef[] = BASE.map((chapter, i) => {
  const start = BASE.slice(0, i).reduce((sum, item) => sum + item.count, 0)
  return { ...chapter, start, end: start + chapter.count - 1 }
})

export interface ChapterView extends ChapterDef {
  /** As histórias do capítulo, pela ordem da lista. */
  levels: LevelDef[]
  /** O chefe: a última história do capítulo. */
  chief: LevelDef
}

/** Os capítulos com as histórias já lá dentro, para os ecrãs. */
export const chapterViews = (): ChapterView[] =>
  CHAPTERS.map((chapter) => {
    const list = levels.slice(chapter.start, chapter.end + 1)
    return { ...chapter, levels: list, chief: list[list.length - 1] }
  })

/** O capítulo de uma história, pelo id. */
export const chapterOf = (levelId: string): ChapterDef | undefined =>
  CHAPTERS.find((chapter) =>
    levels.slice(chapter.start, chapter.end + 1).some((level) => level.id === levelId)
  )

/** O capítulo da história que está naquela posição da lista. */
export const chapterAt = (index: number): ChapterDef | undefined =>
  CHAPTERS.find((chapter) => index >= chapter.start && index <= chapter.end)

/** É a última história do capítulo? */
export const isChief = (levelId: string) => {
  const chapter = chapterOf(levelId)
  return chapter ? levels[chapter.end].id === levelId : false
}
