/**
 * Uma pergunta por história, para o Modo Escola.
 *
 * Cada entrada tem três respostas possíveis e o índice da certa. As perguntas
 * seguem o texto que o nível mostra no fim (ARC 1911).
 */

export interface Question {
  ask: string
  options: [string, string, string]
  /** Índice da resposta certa, de 0 a 2. */
  right: number
}

export const QUESTIONS: Record<string, Question> = {
  'jardim-do-eden': {
    ask: 'Quem plantou o jardim no Éden?',
    options: ['Adão', 'Deus', 'Noé'],
    right: 1,
  },
  'arca-de-noe': {
    ask: 'Quantos dias e noites choveu sobre a terra?',
    options: ['Sete dias', 'Vinte dias', 'Quarenta dias e quarenta noites'],
    right: 2,
  },
  'david-e-golias': {
    ask: 'Com que derrubou David o gigante Golias?',
    options: ['Com uma pedra e uma funda', 'Com uma espada', 'Com um carro de guerra'],
    right: 0,
  },
  'jose-no-egipto': {
    ask: 'O que deu Faraó a José, como sinal de poder?',
    options: ['Um cetro de ouro', 'Uma coroa', 'O seu anel'],
    right: 2,
  },
  'mar-vermelho': {
    ask: 'Como passou o povo de Israel pelo mar?',
    options: ['A pé, por terra seca', 'Em barcos de madeira', 'A nado, de noite'],
    right: 0,
  },
  jerico: {
    ask: 'O que aconteceu às muralhas de Jericó?',
    options: ['Ficaram como estavam', 'Caíram', 'Foram queimadas'],
    right: 1,
  },
  'rainha-ester': {
    ask: 'Quem criou Ester como se fosse sua filha?',
    options: ['Mordecai', 'Hamã', 'Assuero'],
    right: 0,
  },
  'daniel-e-os-leoes': {
    ask: 'Por que razão lançaram Daniel na cova dos leões?',
    options: ['Por roubar no palácio', 'Por mentir ao rei', 'Por orar ao seu Deus'],
    right: 2,
  },
  'jonas-e-o-peixe': {
    ask: 'O que aconteceu a Jonas quando fugiu para Társis?',
    options: ['Foi engolido por um grande peixe', 'Perdeu-se no deserto', 'Foi preso em Nínive'],
    right: 0,
  },
  'noite-em-belem': {
    ask: 'Onde foi deitado o menino Jesus, quando nasceu?',
    options: ['Num palácio', 'Numa manjedoura', 'Dentro de um barco'],
    right: 1,
  },
  'baptismo-de-jesus': {
    ask: 'Quem baptizou Jesus no rio Jordão?',
    options: ['Pedro', 'João', 'Tiago'],
    right: 1,
  },
  'grande-pesca': {
    ask: 'Quantos peixes apanharam os discípulos nessa pesca?',
    options: ['Doze', 'Cinquenta', 'Cento e cinquenta e três'],
    right: 2,
  },
  'paes-e-peixes': {
    ask: 'Quanto havia para dar de comer à multidão?',
    options: ['Cinco pães e dois peixes', 'Dois pães e cinco peixes', 'Sete pães e sete peixes'],
    right: 0,
  },
  zaqueu: {
    ask: 'O que fez Zaqueu para conseguir ver Jesus?',
    options: ['Pediu ajuda aos soldados', 'Subiu a um sicómoro', 'Ficou à janela de casa'],
    right: 1,
  },
  'tumulo-vazio': {
    ask: 'Quem anunciou às mulheres que Jesus tinha ressuscitado?',
    options: ['Dois anjos', 'Os soldados romanos', 'José de Arimateia'],
    right: 0,
  },
}

export const questionFor = (levelId: string) => QUESTIONS[levelId]
