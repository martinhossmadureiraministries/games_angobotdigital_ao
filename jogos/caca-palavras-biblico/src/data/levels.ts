export type DifficultyId = 'easy' | 'medium' | 'hard' | 'master'

export interface DifficultyConfig {
  label: string
  /** Em quantas direcções as palavras podem estar (ver DIRECTIONS em utils/board.ts). */
  dirCount: 4 | 6 | 8
  hints: number
  /** Parte das letras soltas tirada das próprias palavras, para confundir. */
  decoyBias: number
}

export const DIFFICULTIES: Record<DifficultyId, DifficultyConfig> = {
  easy: { label: 'Fácil', dirCount: 4, hints: 3, decoyBias: 0.15 },
  medium: { label: 'Médio', dirCount: 6, hints: 3, decoyBias: 0.35 },
  hard: { label: 'Difícil', dirCount: 8, hints: 2, decoyBias: 0.55 },
  master: { label: 'Mestre', dirCount: 8, hints: 2, decoyBias: 0.78 },
}

/** Casas por lado do tabuleiro, quando o nível não pede outro tamanho. */
export const DEFAULT_SIZE = 10

/** Tradução dos versículos: domínio público, com a grafia actualizada. */
export const BIBLE = { short: 'ARC 1911', full: 'Almeida Revista e Corrigida, 1911' }

export interface LevelDef {
  /**
   * Nome fixo do nível. O progresso do jogador e a imagem
   * (src/assets/historias/<id>.jpg) dependem dele: não o mudes depois de publicar.
   */
  id: string
  name: string
  words: string[]
  verse: string
  ref: string
  difficulty: DifficultyId
  /** Segundos no ritmo normal. */
  timeLimit: number
  /** Casas por lado, se o nível precisar de um tabuleiro maior. */
  size?: number
  /** Palavra escondida fora da lista: quem a encontra ganha uma dica. */
  bonus?: string
}

export const levels: LevelDef[] = [
  {
    id: 'jardim-do-eden',
    name: 'Jardim do Éden',
    words: ['ADÃO', 'EVA', 'JARDIM', 'ÁRVORE', 'FRUTO', 'SERPENTE', 'ÉDEN', 'DEUS'],
    verse:
      'E plantou o Senhor Deus um jardim no Éden, da banda do oriente: e pôs ali o homem que tinha formado.',
    ref: 'Génesis 2:8',
    difficulty: 'easy',
    bonus: 'RIOS',
    timeLimit: 180,
  },
  {
    id: 'arca-de-noe',
    name: 'A Arca de Noé',
    words: ['NOÉ', 'ARCA', 'CHUVA', 'POMBA', 'ANIMAIS', 'ALIANÇA', 'ÁGUA', 'DILÚVIO'],
    verse:
      'E lembrou-se Deus de Noé, e de toda a besta, e de todo o animal, e de toda a rês que com ele estava na arca…',
    ref: 'Génesis 8:1',
    difficulty: 'easy',
    bonus: 'ARCO',
    timeLimit: 170,
  },
  {
    id: 'david-e-golias',
    name: 'David e Golias',
    words: ['DAVID', 'GOLIAS', 'PEDRA', 'FUNDA', 'PASTOR', 'ISRAEL', 'SAUL', 'EXÉRCITO'],
    verse: '…porque do Senhor é a guerra, e ele vos entregará na nossa mão.',
    ref: '1 Samuel 17:47',
    difficulty: 'easy',
    bonus: 'HARPA',
    timeLimit: 160,
  },
  {
    id: 'jose-no-egipto',
    name: 'José no Egipto',
    words: ['JOSÉ', 'EGIPTO', 'FARAÓ', 'SONHOS', 'TRIGO', 'IRMÃOS', 'FOME', 'TÚNICA'],
    verse: 'E o Senhor estava com José, e foi varão próspero…',
    ref: 'Génesis 39:2',
    difficulty: 'medium',
    bonus: 'ANEL',
    timeLimit: 145,
  },
  {
    id: 'mar-vermelho',
    name: 'O Mar Vermelho',
    words: ['MOISÉS', 'CAJADO', 'MAR', 'VENTO', 'NUVEM', 'ÊXODO', 'CAMINHO', 'POVO'],
    verse: 'O Senhor pelejará por vós, e vos calareis.',
    ref: 'Êxodo 14:14',
    difficulty: 'medium',
    bonus: 'FARAÓ',
    timeLimit: 140,
  },
  {
    id: 'jerico',
    name: 'Jericó',
    words: ['JOSUÉ', 'RAABE', 'JERICÓ', 'MURALHA', 'GRITO', 'SETE', 'TROMBETA', 'MARCHA'],
    verse: '…Gritai; porque o Senhor vos tem dado a cidade.',
    ref: 'Josué 6:16',
    difficulty: 'medium',
    bonus: 'CORDA',
    timeLimit: 135,
  },
  {
    id: 'rainha-ester',
    name: 'Rainha Ester',
    words: ['ESTER', 'COROA', 'PÉRSIA', 'JEJUM', 'CEPTRO', 'HAMÃ', 'PALÁCIO', 'RAINHA'],
    verse: '…e quem sabe se para tal tempo como este chegaste a este reino?',
    ref: 'Ester 4:14',
    difficulty: 'medium',
    bonus: 'TRONO',
    timeLimit: 130,
  },
  {
    id: 'daniel-e-os-leoes',
    name: 'Daniel e os Leões',
    words: ['DANIEL', 'LEÕES', 'COVA', 'ANJO', 'ORAÇÃO', 'DARIO', 'DECRETO', 'REINO'],
    verse:
      'O meu Deus enviou o seu anjo, e fechou a boca dos leões, para que não me fizessem dano…',
    ref: 'Daniel 6:22',
    difficulty: 'hard',
    bonus: 'JANELA',
    timeLimit: 115,
  },
  {
    id: 'jonas-e-o-peixe',
    name: 'Jonas e o Peixe',
    words: ['JONAS', 'PEIXE', 'NÍNIVE', 'NAVIO', 'ONDAS', 'TÁRSIS', 'PROFETA', 'VENTRE'],
    verse: '…Da minha angústia clamei ao Senhor, e ele me respondeu…',
    ref: 'Jonas 2:2',
    difficulty: 'hard',
    bonus: 'PRECE',
    timeLimit: 110,
  },
  {
    id: 'noite-em-belem',
    name: 'Noite em Belém',
    words: ['BELÉM', 'MARIA', 'JESUS', 'MAGOS', 'ESTRELA', 'OURO', 'PASTORES', 'MENINO'],
    verse: '…hoje, na cidade de David, vos nasceu o Salvador, que é Cristo, o Senhor.',
    ref: 'Lucas 2:11',
    difficulty: 'hard',
    bonus: 'INCENSO',
    timeLimit: 105,
  },
  {
    id: 'baptismo-de-jesus',
    name: 'O Baptismo',
    words: ['JOÃO', 'JORDÃO', 'RIO', 'POMBA', 'BAPTISMO', 'CÉUS', 'ESPÍRITO', 'FILHO'],
    verse: '…Este é o meu Filho amado, em quem me comprazo.',
    ref: 'Mateus 3:17',
    difficulty: 'hard',
    bonus: 'ÁGUA',
    timeLimit: 100,
  },
  {
    id: 'grande-pesca',
    name: 'A Grande Pesca',
    words: ['PEDRO', 'REDES', 'BARCO', 'LAGO', 'PEIXES', 'TIAGO', 'MESTRE', 'PESCA'],
    verse: '…Não temas: de agora em diante serás pescador de homens.',
    ref: 'Lucas 5:10',
    difficulty: 'master',
    bonus: 'CANOA',
    timeLimit: 90,
  },
  {
    id: 'paes-e-peixes',
    name: 'Pães e Peixes',
    words: ['PÃES', 'PEIXES', 'CEVADA', 'RAPAZ', 'CESTOS', 'CINCO', 'MULTIDÃO', 'FILIPE'],
    verse: '…Recolhei os pedaços que sobejaram, para que nada se perca.',
    ref: 'João 6:12',
    difficulty: 'master',
    bonus: 'MILAGRE',
    timeLimit: 85,
  },
  {
    id: 'zaqueu',
    name: 'Zaqueu',
    words: ['ZAQUEU', 'FIGUEIRA', 'CASA', 'JERICÓ', 'POBRES', 'FORTUNA', 'ALEGRIA', 'SALVAÇÃO'],
    verse: 'Porque o Filho do homem veio buscar e salvar o que se havia perdido.',
    ref: 'Lucas 19:10',
    difficulty: 'master',
    bonus: 'RAMO',
    timeLimit: 80,
  },
  {
    id: 'tumulo-vazio',
    name: 'O Túmulo Vazio',
    words: ['TÚMULO', 'PEDRA', 'JARDIM', 'ANJOS', 'VIDA', 'MARIA', 'MESTRE', 'DOMINGO'],
    verse: 'Não está aqui, porém já ressuscitou…',
    ref: 'Lucas 24:6',
    difficulty: 'master',
    bonus: 'LINHO',
    timeLimit: 75,
  },
]

const images = import.meta.glob<string>('../assets/historias/*.jpg', {
  eager: true,
  import: 'default',
})

export const storyImage = (level: LevelDef) => images[`../assets/historias/${level.id}.jpg`]

export type TimerPace = 'relaxed' | 'normal' | 'blitz'

export function levelTime(level: LevelDef, pace: TimerPace): number {
  if (pace === 'relaxed') return level.timeLimit + 30
  if (pace === 'blitz') return Math.max(45, level.timeLimit - 20)
  return level.timeLimit
}
