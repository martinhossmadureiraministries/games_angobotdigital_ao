/**
 * Baús da Aventura: um a cada quatro etapas, dez ao todo.
 *
 * Abrem quando as etapas indicadas estão concluídas e dão moedas, dicas para o
 * próximo tabuleiro ou um cartão dourado para a colecção. O chefe de cada
 * capítulo também dá um cartão dourado (ver src/data/chapters.ts).
 */

/** Cartões que só saem dos baús (versículos de domínio público, ARC 1911). */
export interface GoldenCard {
  id: string
  title: string
  verse: string
  ref: string
  /** Capítulo cujo chefe dá este cartão (ver src/data/chapters.ts). */
  chapter?: string
}

export const GOLDEN_CARDS: GoldenCard[] = [
  {
    id: 'ouro:promessa',
    title: 'A promessa',
    verse: 'O Senhor é o meu pastor; nada me faltará.',
    ref: 'Salmo 23:1',
  },
  {
    id: 'ouro:refugio',
    title: 'O refúgio',
    verse: 'Deus é o nosso refúgio e fortaleza, socorro bem presente na angústia.',
    ref: 'Salmo 46:1',
  },
  {
    id: 'ouro:vitoria',
    title: 'A vitória',
    verse: 'Mas graças a Deus, que nos dá a vitória por nosso Senhor Jesus Cristo.',
    ref: '1 Coríntios 15:57',
  },
  {
    id: 'ouro:origens',
    title: 'No princípio',
    verse: 'No princípio criou Deus os céus e a terra.',
    ref: 'Génesis 1:1',
    chapter: 'origens',
  },
  {
    id: 'ouro:egipto',
    title: 'O Senhor peleja',
    verse: 'O Senhor pelejará por vós, e vós estareis quietos.',
    ref: 'Êxodo 14:14',
    chapter: 'egipto',
  },
  {
    id: 'ouro:reino',
    title: 'Do Senhor é a guerra',
    verse: 'Pois do Senhor é a guerra, e ele vos entregará na nossa mão.',
    ref: '1 Samuel 17:47',
    chapter: 'reino',
  },
  {
    id: 'ouro:exilio',
    title: 'No fogo e na água',
    verse: 'Quando passares pelas águas, estarei contigo.',
    ref: 'Isaías 43:2',
    chapter: 'exilio',
  },
  {
    id: 'ouro:milagres',
    title: 'A luz e a salvação',
    verse: 'O Senhor é a minha luz e a minha salvação; a quem temerei?',
    ref: 'Salmo 27:1',
    chapter: 'milagres',
  },
  {
    id: 'ouro:caminho',
    title: 'O caminho',
    verse: 'Eu sou o caminho, e a verdade, e a vida; ninguém vem ao Pai, senão por mim.',
    ref: 'João 14:6',
    chapter: 'caminho',
  },
]

export type ChestPrize =
  | { kind: 'moedas'; amount: number }
  | { kind: 'dicas'; amount: number }
  | { kind: 'cartao'; card: string }

export interface ChestDef {
  id: string
  /** Quantas etapas da Aventura têm de estar concluídas para o baú abrir. */
  after: number
  prize: ChestPrize
}

export const CHESTS: ChestDef[] = [
  { id: 'bau-1', after: 4, prize: { kind: 'moedas', amount: 15 } },
  { id: 'bau-2', after: 8, prize: { kind: 'dicas', amount: 2 } },
  { id: 'bau-3', after: 12, prize: { kind: 'cartao', card: 'ouro:promessa' } },
  { id: 'bau-4', after: 16, prize: { kind: 'moedas', amount: 40 } },
  { id: 'bau-5', after: 20, prize: { kind: 'cartao', card: 'ouro:vitoria' } },
  { id: 'bau-6', after: 24, prize: { kind: 'moedas', amount: 60 } },
  { id: 'bau-7', after: 28, prize: { kind: 'dicas', amount: 3 } },
  { id: 'bau-8', after: 32, prize: { kind: 'cartao', card: 'ouro:refugio' } },
  { id: 'bau-9', after: 36, prize: { kind: 'moedas', amount: 80 } },
  { id: 'bau-10', after: 40, prize: { kind: 'cartao', card: 'ouro:reino' } },
]

export const goldenCard = (id: string) => GOLDEN_CARDS.find((card) => card.id === id)

/** O cartão dourado que o chefe daquele capítulo entrega. */
export const chapterCard = (chapter: string) =>
  GOLDEN_CARDS.find((card) => card.chapter === chapter)

/** Texto curto do prémio, para os cartões dos baús e os avisos. */
export function prizeLabel(prize: ChestPrize): string {
  if (prize.kind === 'moedas') return `${prize.amount} moedas`
  if (prize.kind === 'dicas') return `${prize.amount} dicas para o próximo tabuleiro`
  return `Cartão dourado «${goldenCard(prize.card)?.title ?? 'surpresa'}»`
}

/** Versão curta, para o cartão do baú (o aviso usa a frase completa). */
export function prizeShort(prize: ChestPrize): string {
  if (prize.kind === 'moedas') return `${prize.amount} moedas`
  if (prize.kind === 'dicas') return `${prize.amount} dicas`
  return 'Cartão dourado'
}
