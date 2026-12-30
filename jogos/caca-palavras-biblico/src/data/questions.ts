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
  'criacao': {
    ask: 'Que fez Deus no primeiro dia?',
    options: ['A luz', 'O mar', 'Os animais'],
    right: 0,
  },
  'caim-e-abel': {
    ask: 'Que fez Caim ao irmão?',
    options: ['Levá-lo ao Egipto', 'Matá-lo no campo', 'Dar-lhe o rebanho'],
    right: 1,
  },
  'torre-de-babel': {
    ask: 'Porque pararam a torre?',
    options: ['Faltou o tijolo', 'Chegou a chuva', 'Deus confundiu as línguas'],
    right: 2,
  },
  'abraao-parte': {
    ask: 'O que pediu Deus a Abrão?',
    options: ['Sair da sua terra', 'Ficar em Ur', 'Construir um barco'],
    right: 0,
  },
  'isaque-na-montanha': {
    ask: 'Que respondeu Abraão sobre o cordeiro?',
    options: ['Não há cordeiro', 'Trouxemos um carneiro', 'Deus proverá para si o cordeiro'],
    right: 2,
  },
  'jaco-e-a-escada': {
    ask: 'O que viu Jacó no sonho?',
    options: ['Uma escada com anjos', 'Um exército', 'Um jardim'],
    right: 0,
  },
  'sarca-ardente': {
    ask: 'Porque se admirou Moisés?',
    options: ['O monte tremia', 'A sarça ardia sem se consumir', 'O rio secou'],
    right: 1,
  },
  'mana-no-deserto': {
    ask: 'O que era o maná?',
    options: ['O pão que o Senhor deu', 'Uma fruta do deserto', 'Um peixe do Nilo'],
    right: 0,
  },
  'dez-mandamentos': {
    ask: 'Onde recebeu Moisés os mandamentos?',
    options: ['No deserto de Sur', 'Em Jericó', 'No monte Sinai'],
    right: 2,
  },
  'raabe-e-os-espias': {
    ask: 'Como ajudou Raabe os espias?',
    options: ['Levou-os ao palácio', 'Escondeu-os no telhado', 'Deu-lhes cavalos'],
    right: 1,
  },
  'sansao-e-os-filisteus': {
    ask: 'Onde estava a força de Sansão?',
    options: ['No seu cabelo', 'Na sua espada', 'No seu escudo'],
    right: 0,
  },
  'rute-e-noemi': {
    ask: 'Que disse Rute a Noemi?',
    options: ['O teu povo é o meu povo', 'Vou voltar para Moabe', 'Não posso seguir-te'],
    right: 0,
  },
  'samuel-ouve-deus': {
    ask: 'Que respondeu Samuel?',
    options: ['Não quero ouvir', 'Fala, porque o teu servo ouve', 'Estou a dormir'],
    right: 1,
  },
  'salomao-e-a-sabedoria': {
    ask: 'O que pediu Salomão a Deus?',
    options: ['Riquezas', 'Um exército', 'Um coração entendido'],
    right: 2,
  },
  'elias-no-carmelo': {
    ask: 'O que caiu sobre o altar de Elias?',
    options: ['Fogo', 'Chuva', 'Maná'],
    right: 0,
  },
  'fornalha-ardente': {
    ask: 'Quem andava com os três jovens na fornalha?',
    options: ['O rei', 'Um anjo', 'Um soldado'],
    right: 1,
  },
  'fuga-para-o-egipto': {
    ask: 'Porque fugiu a família para o Egipto?',
    options: ['Para pagar impostos', 'Para visitar parentes', 'Por causa de Herodes'],
    right: 2,
  },
  'tentacao-no-deserto': {
    ask: 'Que respondeu Jesus à tentação?',
    options: ['Nem só de pão viverá o homem', 'Vou fazer um milagre', 'Não tenho fome'],
    right: 0,
  },
  'tempestade-acalmada': {
    ask: 'Que disse Jesus ao mar?',
    options: ['Afasta-te', 'Cala-te, aquieta-te', 'Enche-te'],
    right: 1,
  },
  'bartimeu-ve': {
    ask: 'O que pediu Bartimeu a Jesus?',
    options: ['Dinheiro', 'Ser levado a casa', 'Poder ver'],
    right: 2,
  },
  'bom-samaritano': {
    ask: 'Quem ajudou o homem ferido?',
    options: ['Um sacerdote', 'Um levita', 'Um samaritano'],
    right: 2,
  },
  'filho-prodigo': {
    ask: 'O que fez o pai quando o filho voltou?',
    options: ['Fechou a porta', 'Correu e abraçou-o', 'Pediu contas'],
    right: 1,
  },
  'mulher-samaritana': {
    ask: 'Que ofereceu Jesus à mulher?',
    options: ['Água viva', 'Um poço novo', 'Pão do céu'],
    right: 0,
  },
  'ultima-ceia': {
    ask: 'O que disse Jesus sobre o pão?',
    options: ['Fazei isto em memória de mim', 'Guardai-o para amanhã', 'Reparti-o pelos pobres'],
    right: 0,
  },
  'pentecostes': {
    ask: 'O que encheu os discípulos em Jerusalém?',
    options: ['Uma nuvem', 'O Espírito Santo', 'O orvalho'],
    right: 1,
  },
}

export const questionFor = (levelId: string) => QUESTIONS[levelId]
