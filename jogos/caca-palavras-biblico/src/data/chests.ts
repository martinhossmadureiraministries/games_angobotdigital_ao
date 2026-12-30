/**
 * Baús da Aventura: um a cada três etapas.
 *
 * Abrem quando as etapas indicadas estão concluídas e dão moedas, dicas para o
 * próximo tabuleiro ou um cartão dourado para a colecção.
 */

/** Cartões que só saem dos baús (versículos de domínio público, ARC 1911). */
export interface GoldenCard {
  id: string
  title: string
  verse: string
  ref: string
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
  { id: 'bau-1', after: 3, prize: { kind: 'moedas', amount: 15 } },
  { id: 'bau-2', after: 6, prize: { kind: 'dicas', amount: 2 } },
  { id: 'bau-3', after: 9, prize: { kind: 'cartao', card: 'ouro:promessa' } },
  { id: 'bau-4', after: 12, prize: { kind: 'moedas', amount: 40 } },
  { id: 'bau-5', after: 15, prize: { kind: 'cartao', card: 'ouro:vitoria' } },
]

export const goldenCard = (id: string) => GOLDEN_CARDS.find((card) => card.id === id)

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
