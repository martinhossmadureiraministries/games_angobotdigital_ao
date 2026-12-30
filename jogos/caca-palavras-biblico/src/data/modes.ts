/** Os modos de jogo. A ordem é a que aparece no menu. */
export type ModeId = 'aventura' | 'classico' | 'escola' | 'desafio' | 'diario'

export interface ModeDef {
  id: ModeId
  name: string
  /** Uma linha, para o cartão do menu. */
  about: string
  /** Cor do cartão, igual à das etiquetas do jogo. */
  tone: 'verde' | 'laranja' | 'vermelho' | 'azul' | 'roxo'
  /** Texto que o mascote diz quando o jogador passa por cima. */
  fala: string
}

export const MODES: ModeDef[] = [
  {
    id: 'aventura',
    name: 'Aventura',
    about: 'Sobe de etapa em etapa, ganha estrelas e chega ao fim da história.',
    tone: 'verde',
    fala: 'Aqui vamos de história em história!',
  },
  {
    id: 'classico',
    name: 'Clássico',
    about: 'As 15 histórias à tua escolha, sem pressa de subir.',
    tone: 'laranja',
    fala: 'Escolhe a história que quiseres.',
  },
  {
    id: 'desafio',
    name: 'Desafio',
    about: 'Um minuto, palavras a mais. Quantas consegues encontrar?',
    tone: 'vermelho',
    fala: 'Um minuto. Preparado?',
  },
  {
    id: 'diario',
    name: 'Diário',
    about: 'Um tabuleiro por dia e um versículo para levares contigo.',
    tone: 'azul',
    fala: 'Um tabuleiro novo, todos os dias.',
  },
  {
    id: 'escola',
    name: 'Escola',
    about: 'Sem tempo, com uma pergunta no fim. Feito para uma aula.',
    tone: 'roxo',
    fala: 'Vamos aprender a história toda.',
  },
]

export const modeById = (id: ModeId) => MODES.find((mode) => mode.id === id)!
