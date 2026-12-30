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

const existentes: LevelDef[] = [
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

/**
 * As 25 histórias novas. Cada uma segue o molde das primeiras: 8 palavras,
 * uma palavra bónus, um versículo do ARC e um tempo próprio.
 */
const novas: LevelDef[] = [
  {
    id: 'criacao',
    name: 'A Criação',
    words: ['LUZ', 'CÉU', 'TERRA', 'MAR', 'SOL', 'LUA', 'ESTRELAS', 'ADÃO'],
    verse:
      'No princípio criou Deus os céus e a terra.',
    ref: 'Génesis 1:1',
    difficulty: 'easy',
    bonus: 'AVE',
    timeLimit: 165,
  },
  {
    id: 'caim-e-abel',
    name: 'Caim e Abel',
    words: ['CAIM', 'ABEL', 'OFERTA', 'CAMPO', 'IRMÃO', 'SANGUE', 'PASTOR', 'LAVOURA'],
    verse:
      'E disse o Senhor a Caim: Onde está Abel, teu irmão?',
    ref: 'Génesis 4:9',
    difficulty: 'easy',
    bonus: 'SUOR',
    timeLimit: 160,
  },
  {
    id: 'torre-de-babel',
    name: 'A Torre de Babel',
    words: ['TORRE', 'LÍNGUA', 'TIJOLO', 'CIDADE', 'POVO', 'ALTURA', 'CONFUSÃO', 'BABILÓNIA'],
    verse:
      'Eia, desçamos e confundamos ali a sua língua, para que não entenda um a língua do outro.',
    ref: 'Génesis 11:7',
    difficulty: 'easy',
    bonus: 'CÉU',
    timeLimit: 170,
  },
  {
    id: 'abraao-parte',
    name: 'Abraão parte',
    words: ['ABRAÃO', 'SARAI', 'CANAÃ', 'TERRA', 'PROMESSA', 'BÊNÇÃO', 'ALTAR', 'VIAGEM'],
    verse:
      'E disse o Senhor a Abrão: Sai-te da tua terra, e da tua parentela, e da casa de teu pai, para a terra que eu te mostrarei.',
    ref: 'Génesis 12:1',
    difficulty: 'easy',
    bonus: 'TENDA',
    timeLimit: 165,
  },
  {
    id: 'isaque-na-montanha',
    name: 'Isaque na montanha',
    words: ['ISAQUE', 'ABRAÃO', 'MONTE', 'LENHA', 'CORDEIRO', 'ALTAR', 'FACA', 'OBEDIÊNCIA'],
    verse:
      'E disse Abraão: Deus proverá para si o cordeiro, meu filho. Assim foram ambos juntos.',
    ref: 'Génesis 22:8',
    difficulty: 'medium',
    bonus: 'ANJO',
    timeLimit: 180,
  },
  {
    id: 'jaco-e-a-escada',
    name: 'Jacó e a escada',
    words: ['JACÓ', 'ESCADA', 'SONHO', 'ANJOS', 'PEDRA', 'BETEL', 'PROMESSA', 'NOITE'],
    verse:
      'E sonhou: e eis uma escada posta na terra, cujo topo tocava nos céus; e eis que os anjos de Deus subiam e desciam por ela.',
    ref: 'Génesis 28:12',
    difficulty: 'medium',
    bonus: 'ÓLEO',
    timeLimit: 175,
  },
  {
    id: 'sarca-ardente',
    name: 'A sarça ardente',
    words: ['MOISÉS', 'SARÇA', 'FOGO', 'MONTE', 'SANDÁLIAS', 'EGIPTO', 'PASTOR', 'VOZ'],
    verse:
      'E viu Moisés que a sarça ardia no fogo, e a sarça não se consumia.',
    ref: 'Êxodo 3:2',
    difficulty: 'medium',
    bonus: 'HOREBE',
    timeLimit: 180,
  },
  {
    id: 'mana-no-deserto',
    name: 'O maná no deserto',
    words: ['MANÁ', 'DESERTO', 'PÃO', 'CODORNIZES', 'ORVALHO', 'SÁBADO', 'MOISÉS', 'FOME'],
    verse:
      'Então disse Moisés: Este é o pão que o Senhor vos deu para comer.',
    ref: 'Êxodo 16:15',
    difficulty: 'medium',
    bonus: 'JARRO',
    timeLimit: 190,
  },
  {
    id: 'dez-mandamentos',
    name: 'Os dez mandamentos',
    words: ['MANDAMENTOS', 'SINAÍ', 'TÁBUAS', 'PEDRA', 'DEUS', 'POVO', 'FOGO', 'TROVÃO'],
    verse:
      'Eu sou o Senhor teu Deus, que te tirei da terra do Egipto, da casa da servidão.',
    ref: 'Êxodo 20:2',
    difficulty: 'hard',
    size: 12,
    bonus: 'ALTAR',
    timeLimit: 220,
  },
  {
    id: 'raabe-e-os-espias',
    name: 'Raabe e os espias',
    words: ['RAABE', 'ESPIAS', 'JERICÓ', 'CORDA', 'JANELA', 'MURO', 'CASA', 'REI'],
    verse:
      'E a mulher tomou os dois homens, e os escondeu.',
    ref: 'Josué 2:4',
    difficulty: 'medium',
    bonus: 'TELHADO',
    timeLimit: 185,
  },
  {
    id: 'sansao-e-os-filisteus',
    name: 'Sansão e os filisteus',
    words: ['SANSÃO', 'DALILA', 'FORÇA', 'CABELO', 'FILISTEUS', 'TEMPLO', 'MOINHO', 'CADEIAS'],
    verse:
      'E Sansão clamou ao Senhor, e disse: Senhor Deus, lembra-te de mim, e esforça-me agora somente esta vez.',
    ref: 'Juízes 16:28',
    difficulty: 'hard',
    bonus: 'LEÃO',
    timeLimit: 225,
  },
  {
    id: 'rute-e-noemi',
    name: 'Rute e Noemi',
    words: ['RUTE', 'NOEMI', 'MOABE', 'BELÉM', 'ESPIGAS', 'CAMPO', 'BOAZ', 'FAMÍLIA'],
    verse:
      'O teu povo é o meu povo, e o teu Deus é o meu Deus.',
    ref: 'Rute 1:16',
    difficulty: 'easy',
    bonus: 'SEARA',
    timeLimit: 170,
  },
  {
    id: 'samuel-ouve-deus',
    name: 'Samuel ouve Deus',
    words: ['SAMUEL', 'ELI', 'TEMPLO', 'VOZ', 'NOITE', 'LÂMPADA', 'SERVIDOR', 'CHAMADO'],
    verse:
      'E disse Samuel: Fala, porque o teu servo ouve.',
    ref: '1 Samuel 3:10',
    difficulty: 'easy',
    bonus: 'SONO',
    timeLimit: 175,
  },
  {
    id: 'salomao-e-a-sabedoria',
    name: 'Salomão e a sabedoria',
    words: ['SALOMÃO', 'SABEDORIA', 'SONHO', 'REINO', 'JULGAR', 'POVO', 'GIBEÃO', 'OURO'],
    verse:
      'Dá, pois, ao teu servo um coração entendido, para julgar o teu povo, para que prudentemente discirna entre o bem e o mal.',
    ref: '1 Reis 3:9',
    difficulty: 'medium',
    bonus: 'COROA',
    timeLimit: 195,
  },
  {
    id: 'elias-no-carmelo',
    name: 'Elias no Carmelo',
    words: ['ELIAS', 'CARMELO', 'ALTAR', 'FOGO', 'PROFETA', 'BAAL', 'CHUVA', 'OROU'],
    verse:
      'Então caiu fogo do Senhor, e consumiu o holocausto, e a lenha, e as pedras, e o pó, e ainda lambeu a água que estava no rego.',
    ref: '1 Reis 18:38',
    difficulty: 'hard',
    bonus: 'CORVO',
    timeLimit: 230,
  },
  {
    id: 'fornalha-ardente',
    name: 'A fornalha ardente',
    words: ['FORNALHA', 'FOGO', 'REI', 'BABILÓNIA', 'ANJO', 'CORDAS', 'FORNO', 'JOVENS'],
    verse:
      'Eis que o nosso Deus, a quem nós servimos, é que nos pode livrar; ele nos livrará da fornalha de fogo ardente.',
    ref: 'Daniel 3:17',
    difficulty: 'hard',
    bonus: 'OURO',
    timeLimit: 225,
  },
  {
    id: 'fuga-para-o-egipto',
    name: 'A fuga para o Egipto',
    words: ['JOSÉ', 'MARIA', 'JESUS', 'EGIPTO', 'ANJO', 'SONHO', 'HERODES', 'MENINO'],
    verse:
      'Levanta-te, e toma o menino e sua mãe, e foge para o Egipto.',
    ref: 'Mateus 2:13',
    difficulty: 'easy',
    bonus: 'BURRO',
    timeLimit: 175,
  },
  {
    id: 'tentacao-no-deserto',
    name: 'A tentação no deserto',
    words: ['JESUS', 'DESERTO', 'JEJUM', 'TENTAÇÃO', 'PÃO', 'PEDRA', 'ANJO', 'PALAVRA'],
    verse:
      'Está escrito: Nem só de pão viverá o homem, mas de toda a palavra que sai da boca de Deus.',
    ref: 'Mateus 4:4',
    difficulty: 'medium',
    bonus: 'FOME',
    timeLimit: 190,
  },
  {
    id: 'tempestade-acalmada',
    name: 'A tempestade acalmada',
    words: ['BARCO', 'TEMPESTADE', 'ONDA', 'VENTO', 'DISCÍPULOS', 'JESUS', 'MEDO', 'MAR'],
    verse:
      'E ele, despertando, repreendeu o vento, e disse ao mar: Cala-te, aquieta-te.',
    ref: 'Marcos 4:39',
    difficulty: 'hard',
    bonus: 'VELA',
    timeLimit: 230,
  },
  {
    id: 'bartimeu-ve',
    name: 'Bartimeu vê',
    words: ['BARTIMEU', 'CEGO', 'JERICÓ', 'CAMINHO', 'JESUS', 'LUZ', 'OLHOS', 'MENDIGO'],
    verse:
      'E Jesus disse-lhe: Vai, a tua fé te salvou. E logo viu, e seguiu a Jesus pelo caminho.',
    ref: 'Marcos 10:52',
    difficulty: 'easy',
    bonus: 'CAPA',
    timeLimit: 185,
  },
  {
    id: 'bom-samaritano',
    name: 'O bom samaritano',
    words: ['SAMARITANO', 'JERICÓ', 'LADRÕES', 'SACERDOTE', 'LEVITA', 'AZEITE', 'JUMENTO', 'ESTALAGEM'],
    verse:
      'Mas um samaritano, que ia de viagem, chegou ao pé dele, e, vendo-o, moveu-se de íntima compaixão.',
    ref: 'Lucas 10:33',
    difficulty: 'medium',
    bonus: 'FERIDAS',
    timeLimit: 210,
  },
  {
    id: 'filho-prodigo',
    name: 'O filho pródigo',
    words: ['FILHO', 'PAI', 'HERANÇA', 'PORCOS', 'FOME', 'VOLTA', 'ABRAÇO', 'FESTA'],
    verse:
      'E, quando ainda estava longe, viu-o seu pai, e moveu-se de íntima compaixão, e, correndo, lançou-se-lhe ao pescoço, e o beijou.',
    ref: 'Lucas 15:20',
    difficulty: 'medium',
    bonus: 'ANEL',
    timeLimit: 215,
  },
  {
    id: 'mulher-samaritana',
    name: 'A mulher samaritana',
    words: ['POÇO', 'ÁGUA', 'SAMARIA', 'JESUS', 'SEDE', 'ESPÍRITO', 'VIDA', 'DISCÍPULOS'],
    verse:
      'Mas aquele que beber da água que eu lhe der nunca terá sede; mas a água que eu lhe der se fará nele uma fonte de água que salte para a vida eterna.',
    ref: 'João 4:14',
    difficulty: 'hard',
    bonus: 'CÂNTARO',
    timeLimit: 235,
  },
  {
    id: 'ultima-ceia',
    name: 'A última ceia',
    words: ['CEIA', 'PÃO', 'VINHO', 'DISCÍPULOS', 'JERUSALÉM', 'CÁLICE', 'MESA', 'MEMÓRIA'],
    verse:
      'Isto é o meu corpo, que por vós é dado; fazei isto em memória de mim.',
    ref: 'Lucas 22:19',
    difficulty: 'medium',
    bonus: 'PÉS',
    timeLimit: 220,
  },
  {
    id: 'pentecostes',
    name: 'Pentecostes',
    words: ['ESPÍRITO', 'FOGO', 'VENTO', 'LÍNGUAS', 'APÓSTOLOS', 'PEDRO', 'JERUSALÉM', 'IGREJA'],
    verse:
      'E todos foram cheios do Espírito Santo, e começaram a falar noutras línguas, conforme o Espírito Santo lhes concedia que falassem.',
    ref: 'Actos 2:4',
    difficulty: 'master',
    bonus: 'CASA',
    timeLimit: 250,
  },
]

/** A ordem em que as histórias são contadas, da Criação a Pentecostes. */
const ORDEM = [
  'criacao',
  'jardim-do-eden',
  'caim-e-abel',
  'arca-de-noe',
  'torre-de-babel',
  'abraao-parte',
  'isaque-na-montanha',
  'jaco-e-a-escada',
  'jose-no-egipto',
  'sarca-ardente',
  'mar-vermelho',
  'mana-no-deserto',
  'dez-mandamentos',
  'raabe-e-os-espias',
  'jerico',
  'sansao-e-os-filisteus',
  'rute-e-noemi',
  'samuel-ouve-deus',
  'david-e-golias',
  'salomao-e-a-sabedoria',
  'elias-no-carmelo',
  'jonas-e-o-peixe',
  'fornalha-ardente',
  'daniel-e-os-leoes',
  'rainha-ester',
  'noite-em-belem',
  'fuga-para-o-egipto',
  'baptismo-de-jesus',
  'tentacao-no-deserto',
  'grande-pesca',
  'tempestade-acalmada',
  'bartimeu-ve',
  'paes-e-peixes',
  'zaqueu',
  'bom-samaritano',
  'filho-prodigo',
  'mulher-samaritana',
  'ultima-ceia',
  'tumulo-vazio',
  'pentecostes',
]

const todas = [...existentes, ...novas]

/**
 * Todas as histórias pela ordem bíblica. O progresso é guardado pelo `id`,
 * por isso esta ordem pode mudar sem se perder nada.
 */
/** Casas por lado: 10 até à 15.ª história, 12 até à 30.ª, 14 nas últimas dez. */
const sizeAt = (index: number) => (index < 15 ? 10 : index < 30 ? 12 : 14)

export const levels: LevelDef[] = ORDEM.map((id, index) => {
  const nivel = todas.find((item) => item.id === id)
  if (!nivel) throw new Error('Falta a história ' + id + ' em levels.ts')
  return { ...nivel, size: nivel.size ?? sizeAt(index) }
})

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
