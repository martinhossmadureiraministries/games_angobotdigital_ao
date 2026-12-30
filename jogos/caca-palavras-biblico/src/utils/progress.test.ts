import { beforeEach, describe, expect, test } from 'vitest'
import { CHESTS, GOLDEN_CARDS, chapterCard } from '../data/chests'
import { chapterViews } from '../data/chapters'
import { levels, type LevelDef } from '../data/levels'
import { OUTFITS } from '../data/outfits'
import { generateBoard } from './board'
import { seeded } from './day'
import {
  boardStatus,
  buyHint,
  chestStatus,
  COINS_PER_DAY,
  COINS_PER_STAR,
  dayCard,
  emptyProgress,
  firstPending,
  HINT_PRICE,
  isUnlocked,
  levelCard,
  loadProgress,
  markSchool,
  markDaily,
  markFound,
  totalStars,
  unlockedOutfits,
  openBoard,
  openChest,
  newSchoolSession,
  parseProgress,
  payCoins,
  passSecond,
  readDayCard,
  resetSchool,
  saveProgress,
  serialize,
  spendHint,
  starsFor,
  startBoard,
} from './progress'

/** Três histórias com papel fixo nos testes, independentes da ordem da Aventura. */
const porId = (id: string) => levels.find((level) => level.id === id)!
const garden = porId('jardim-do-eden')
const ark = porId('arca-de-noe')
const david = porId('david-e-golias')
const start = () => startBoard(emptyProgress(), garden.id, generateBoard(garden, 60))
const stored = (value: unknown) => JSON.parse(JSON.stringify(value))

beforeEach(() => localStorage.clear())

describe('durante o jogo', () => {
  test('encontrar todas as palavras conclui o nível e abre o seguinte', () => {
    let progress = start()
    garden.words.forEach((_, i) => {
      expect(progress.completed).toEqual([])
      expect(isUnlocked(progress, 1)).toBe(false)
      progress = markFound(progress, garden, i, progress.boards[garden.id].paths[i])
    })
    expect(boardStatus(garden, progress.boards[garden.id])).toBe('won')
    expect(progress.completed).toEqual([garden.id])
    // Concluir o Éden abre a etapa seguinte e só essa.
    const i = levels.findIndex((level) => level.id === garden.id)
    expect([isUnlocked(progress, i + 1), isUnlocked(progress, i + 2)]).toEqual([true, false])
    expect(firstPending(progress)).toBe(levels.findIndex((level) => level.id === 'criacao'))
    expect(openBoard(progress, garden)).toBeUndefined()
  })

  test('o tempo pára no zero', () => {
    let progress = start()
    for (let i = 0; i < 61; i++) progress = passSecond(progress, garden.id)
    expect(progress.boards[garden.id].timeLeft).toBe(0)
    expect(boardStatus(garden, progress.boards[garden.id])).toBe('timeout')
  })

  test('repetir a dica da mesma palavra não gasta outra', () => {
    const once = spendHint(start(), garden.id, 4)
    expect(once.boards[garden.id].hints).toBe(2)
    expect(spendHint(once, garden.id, 4).boards[garden.id].hints).toBe(2)
  })
})

describe('guardar e voltar a abrir', () => {
  test('retoma o nível exactamente onde ficou', () => {
    let progress = passSecond(spendHint(start(), garden.id, 2), garden.id)
    progress = markFound(progress, garden, 0, [...progress.boards[garden.id].paths[0]].reverse())
    saveProgress(progress)
    expect(loadProgress()).toEqual(progress)
  })

  test('sem nada guardado, ou com lixo, começa do princípio', () => {
    expect(loadProgress()).toEqual(emptyProgress())
    for (const junk of ['{', 'null', '7', '[]', '{"version":3}', '{"version":99}']) {
      localStorage.setItem('biblico-v3-progress', junk)
      expect(loadProgress()).toEqual(emptyProgress())
    }
  })

  test('um tabuleiro estragado não leva os níveis concluídos', () => {
    const good = serialize({ ...start(), completed: [garden.id, ark.id] })
    const board = good.boards[garden.id] as Record<string, unknown>
    for (const bad of [
      {},
      null,
      { ...board, letters: 'ABC' },
      { ...board, paths: undefined },
      { ...board, timeLeft: 'x' },
      { ...board, timeLeft: 9999 },
      { ...board, size: 12 },
    ]) {
      const progress = parseProgress(stored({ ...good, boards: { [garden.id]: bad } }))!
      expect(progress.completed).toEqual([garden.id, ark.id])
      expect(progress.boards).toEqual({})
    }
  })

  test('um tabuleiro sem "found" abre na mesma, sem palavras encontradas', () => {
    const good = serialize(start())
    const board = { ...(good.boards[garden.id] as object), found: undefined }
    const progress = parseProgress(stored({ ...good, boards: { [garden.id]: board } }))!
    expect(progress.boards[garden.id].found).toEqual({})
  })

  test('se as palavras do nível mudarem, monta-se um tabuleiro novo', () => {
    const changed = levels.map((level) =>
      level.id === garden.id ? { ...level, words: [...level.words.slice(1), 'PARAÍSO'] } : level
    )
    const progress = parseProgress(stored(serialize({ ...start(), completed: [garden.id] })), changed)!
    expect(progress.boards).toEqual({})
    expect(progress.completed).toEqual([garden.id])
  })

  test('mudar a ordem dos níveis ou juntar novos não troca o progresso', () => {
    const list = [ark, { ...david, id: 'novo' }, garden, david]
    const progress = parseProgress(stored(serialize({ ...start(), completed: [garden.id] })), list)!
    expect(progress.completed).toEqual([garden.id])
    expect(isUnlocked(progress, 3, list)).toBe(true)
    expect(isUnlocked(progress, 1, list)).toBe(false)
  })
})

describe('progresso das primeiras versões, guardado pelo número do nível', () => {
  const legacy = () => {
    const board = generateBoard(ark, 170)
    const { size: _size, hinted: _hinted, ...old } = board
    return { current: 1, completed: [0], boards: { 1: { ...old, found: { 0: board.paths[0] } } } }
  }

  test.each(['biblico-v2-progress', 'biblico-v1'])('aproveita %s', (key) => {
    const old = legacy()
    localStorage.setItem(key, JSON.stringify(old))
    const progress = loadProgress()
    // A ordem mudou, mas o tabuleiro a meio da Arca continua a ser o que se retoma.
    expect(progress.current).toBe(ark.id)
    expect(progress.completed).toEqual([garden.id])
    expect(progress.boards[ark.id].letters).toEqual(old.boards[1].letters)
    expect(progress.boards[ark.id].found).toEqual({ 0: old.boards[1].found[0] })
  })

  test('mantém os 7 níveis concluídos mesmo com um tabuleiro vazio', () => {
    localStorage.setItem(
      'biblico-v2-progress',
      JSON.stringify({ current: 7, completed: [0, 1, 2, 3, 4, 5, 6], boards: { 7: {} } })
    )
    const progress = loadProgress()
    expect(progress.completed).toHaveLength(7)
    expect(progress.current).toBe(levels[firstPending(progress)].id)
  })
})

describe('estrelas e diário', () => {
  test('três estrelas sem gastar dicas e com metade do tempo', () => {
    const board = generateBoard(garden, 100)
    expect(starsFor(garden, { ...board, timeLeft: 60 })).toBe(3)
    expect(starsFor(garden, { ...board, timeLeft: 20 })).toBe(2)
    expect(starsFor(garden, { ...board, hints: 2, timeLeft: 20 })).toBe(1)
    expect(starsFor(garden, { ...board, hints: 2, timeLeft: 60 })).toBe(2)
  })

  test('as estrelas guardadas nunca descem, mesmo numa partida pior', () => {
    let progress = start()
    garden.words.forEach((_, i) => {
      progress = markFound(progress, garden, i, progress.boards[garden.id].paths[i])
    })
    expect(progress.stars[garden.id]).toBe(3)

    const pior = { ...generateBoard(garden, 100), hints: 0, timeLeft: 5 }
    let outra: typeof progress = {
      ...progress,
      boards: { ...progress.boards, [garden.id]: pior },
    }
    garden.words.forEach((_, i) => {
      outra = markFound(outra, garden, i, outra.boards[garden.id].paths[i])
    })
    expect(outra.stars[garden.id]).toBe(3)
  })

  test('as estrelas e o recorde sobrevivem a guardar e ler', () => {
    const progress = { ...emptyProgress(), stars: { [garden.id]: 2 }, best: 7 }
    saveProgress(progress)
    expect(loadProgress()).toMatchObject({ stars: { [garden.id]: 2 }, best: 7 })
  })

  test('o diário conta dias seguidos e não repete o mesmo dia', () => {
    let progress = markDaily(emptyProgress(), '2026-12-22', garden.id)
    expect(progress.daily).toEqual({ date: '2026-12-22', streak: 1 })
    expect(markDaily(progress, '2026-12-22', garden.id).daily.streak).toBe(1)
    progress = markDaily(progress, '2026-12-23', ark.id)
    expect(progress.daily.streak).toBe(2)
    expect(markDaily(progress, '2026-12-27', ark.id).daily.streak).toBe(1)
  })
})

describe('peregrino e cronómetro', () => {
  test('sem cronómetro as estrelas dependem só das dicas', () => {
    const board = generateBoard(garden, 100)
    expect(starsFor(garden, { ...board, timeLeft: 1 }, false)).toBe(3)
    expect(starsFor(garden, { ...board, hints: 2, timeLeft: 100 }, false)).toBe(2)
    expect(starsFor(garden, { ...board, hints: 1, timeLeft: 100 }, false)).toBe(1)
  })

  test('as estrelas somam-se e abrem as roupas por ordem', () => {
    /** As três estrelas de cada uma das primeiras `n` histórias. */
    const estrelas = (n: number) =>
      Object.fromEntries(levels.slice(0, n).map((item) => [item.id, 3]))
    const com30 = { ...emptyProgress(), stars: estrelas(10) }
    expect(totalStars(com30)).toBe(30)
    expect(unlockedOutfits(com30).map((outfit) => outfit.id)).toEqual(['peregrino', 'pastor'])

    const com60 = { ...emptyProgress(), stars: estrelas(20) }
    expect(unlockedOutfits(com60).map((outfit) => outfit.id)).toEqual([
      'peregrino',
      'pastor',
      'tunica',
    ])

    const com90 = { ...emptyProgress(), stars: estrelas(30) }
    expect(unlockedOutfits(com90).map((outfit) => outfit.id)).toHaveLength(4)
    expect(OUTFITS.map((outfit) => outfit.stars)).toEqual([0, 30, 60, 90])
  })

  test('a roupa escolhida fica guardada, e uma roupa inventada volta à primeira', () => {
    saveProgress({ ...emptyProgress(), outfit: 'pastor' })
    expect(loadProgress().outfit).toBe('pastor')
    localStorage.setItem(
      'biblico-v3-progress',
      JSON.stringify({ version: 3, current: garden.id, completed: [], boards: {}, outfit: 'capuz-x' })
    )
    expect(loadProgress().outfit).toBe('peregrino')
  })
})

test('a palavra bónus dá uma dica e não conclui o nível', () => {
  const board = generateBoard(garden, 60, undefined, seeded(3))
  const progress = startBoard(emptyProgress(), garden.id, board)
  const bonusIndex = garden.words.length
  expect(board.bonus.length).toBeGreaterThan(0)

  const depois = markFound(progress, garden, bonusIndex, board.bonus)
  const game = depois.boards[garden.id]
  expect(game.found[bonusIndex]).toEqual(board.bonus)
  expect(game.hints).toBe(board.hints + 1)
  expect(boardStatus(garden, game)).toBe('playing')
  expect(depois.completed).toEqual([])

  saveProgress(depois)
  expect(loadProgress().boards[garden.id].bonus).toEqual(board.bonus)
})

describe('moedas, cartões e baús', () => {
  /** Conclui um nível do princípio ao fim, sem gastar dicas. */
  function completo(progress: ReturnType<typeof emptyProgress>, level: LevelDef) {
    const inicio = startBoard(progress, level.id, generateBoard(level, 200))
    return level.words.reduce(
      (p, _, i) => markFound(p, level, i, p.boards[level.id].paths[i]),
      inicio
    )
  }

  test('cada estrela nova paga moedas e o nível dá o seu cartão', () => {
    const progress = completo(emptyProgress(), garden)
    expect(progress.stars[garden.id]).toBe(3)
    expect(progress.coins).toBe(3 * COINS_PER_STAR)
    expect(progress.cards).toContain(levelCard(garden.id))
  })

  test('voltar a um nível já ganho não paga outra vez', () => {
    const uma = completo(emptyProgress(), garden)
    const duas = completo(uma, garden)
    expect(duas.coins).toBe(uma.coins)
    expect(duas.cards).toEqual(uma.cards)
  })

  test('o diário paga moedas e um cartão por dia, e repetir o dia não soma', () => {
    const um = markDaily(emptyProgress(), '2026-12-22', garden.id)
    expect(um.coins).toBe(COINS_PER_DAY)
    expect(um.cards).toEqual([dayCard('2026-12-22', garden.id)])
    const dois = markDaily(um, '2026-12-22', garden.id)
    expect(dois).toBe(um)
    const tres = markDaily(um, '2026-12-23', ark.id)
    expect(tres.coins).toBe(2 * COINS_PER_DAY)
    expect(tres.daily.streak).toBe(2)
  })

  test('os dez baús abrem nas etapas certas e só pagam uma vez', () => {
    const [primeiro, segundo, terceiro] = CHESTS
    const vazio = emptyProgress()
    expect(CHESTS).toHaveLength(10)
    expect(CHESTS.map((chest) => chest.after)).toEqual([4, 8, 12, 16, 20, 24, 28, 32, 36, 40])
    expect(CHESTS.map((chest) => chestStatus(vazio, chest))).toEqual(CHESTS.map(() => 'fechado'))

    const quatro = { ...vazio, completed: levels.slice(0, 4).map((level) => level.id) }
    expect(chestStatus(quatro, primeiro)).toBe('pronto')
    expect(chestStatus(quatro, segundo)).toBe('fechado')

    const aberto = openChest(quatro, primeiro)
    expect(chestStatus(aberto, primeiro)).toBe('aberto')
    expect(aberto.coins).toBe(15)
    expect(openChest(aberto, primeiro)).toBe(aberto)

    const oito = { ...aberto, completed: levels.slice(0, 8).map((level) => level.id) }
    expect(openChest(oito, segundo).bonusHints).toBe(2)

    const doze = { ...oito, completed: levels.slice(0, 12).map((level) => level.id) }
    const comCartao = openChest(doze, terceiro)
    expect(comCartao.cards).toContain('ouro:promessa')
    expect(comCartao.coins).toBe(15)
    expect(GOLDEN_CARDS.map((card) => card.id)).toContain('ouro:promessa')
  })

  test('o chefe de cada capítulo entrega o cartão dourado do capítulo', () => {
    const capitulos = chapterViews()
    const progress = capitulos.reduce((p, chapter) => completo(p, chapter.chief), emptyProgress())
    for (const chapter of capitulos) {
      expect(progress.cards).toContain(levelCard(chapter.chief.id))
      expect(progress.cards).toContain(chapterCard(chapter.id)!.id)
    }
    expect(new Set(capitulos.map((chapter) => chapterCard(chapter.id)?.id)).size).toBe(6)
  })

  test('um baú fechado não abre, mesmo que se insista', () => {
    const vazio = emptyProgress()
    expect(openChest(vazio, CHESTS[0])).toBe(vazio)
  })

  test('comprar uma dica custa moedas e só funciona com saldo', () => {
    const comMoedas = { ...start(), coins: HINT_PRICE + 5 }
    const comprada = buyHint(comMoedas, garden.id)
    expect(comprada.boards[garden.id].hints).toBe(comMoedas.boards[garden.id].hints + 1)
    expect(comprada.coins).toBe(5)
    expect(buyHint(comprada, garden.id)).toBe(comprada)
    expect(payCoins(comprada, 10)).toBe(comprada)
    expect(payCoins(comprada, 5).coins).toBe(0)
  })

  test('as moedas, os cartões e os baús ficam guardados, sem lixo', () => {
    const progress = {
      ...emptyProgress(),
      coins: 90,
      cards: [
        levelCard(garden.id),
        // Formato antigo, só com o dia: lê-se e completa-se com a história da altura.
        'dia:2026-12-20',
        // Formato novo: o dia e a história que saiu.
        'dia:2026-12-21:zaqueu',
        'nivel:inventado',
        'ouro:vitoria',
      ],
      chests: ['bau-1', 'bau-99'],
      bonusHints: 3,
    }
    saveProgress(progress)
    const lido = loadProgress()
    expect(lido.coins).toBe(90)
    const antigo = lido.cards.find((id) => id.startsWith('dia:2026-12-20:'))
    expect(antigo).toBeTruthy()
    expect(readDayCard(antigo!)?.levelId).toBeTruthy()
    expect(lido.cards).toContain('dia:2026-12-21:zaqueu')
    expect(lido.cards).toContain(levelCard(garden.id))
    expect(lido.cards).toContain('ouro:vitoria')
    expect(lido.cards).not.toContain('nivel:inventado')
    expect(lido.chests).toEqual(['bau-1'])
    expect(lido.bonusHints).toBe(3)
  })

  test('quem já jogava antes das moedas recebe-as pelas estrelas que tem', () => {
    const antigo = parseProgress({
      version: 3,
      current: garden.id,
      completed: [garden.id],
      stars: { [garden.id]: 3 },
      boards: {},
    })
    expect(antigo?.coins).toBe(3 * COINS_PER_STAR)
    expect(antigo?.cards).toEqual([levelCard(garden.id)])
    expect(antigo?.chests).toEqual([])
    expect(antigo?.bonusHints).toBe(0)
  })
})

describe('modo escola', () => {
  test('cada tabuleiro soma palavras, dicas e perguntas sem mexer nos níveis', () => {
    let progress = markSchool(emptyProgress(), { words: 8, hints: 1, right: true })
    progress = markSchool(progress, { words: 7, hints: 0, right: false })
    expect(progress.school).toEqual({ boards: 2, words: 15, hints: 1, asked: 2, right: 1 })
    expect(progress.completed).toEqual([])
    expect(progress.stars).toEqual({})
    expect(resetSchool(progress).school).toEqual(newSchoolSession())
  })

  test('a aula fica guardada e os números estragados são postos a zero', () => {
    saveProgress({
      ...emptyProgress(),
      school: { boards: 3, words: 24, hints: 2, asked: 3, right: 2 },
    })
    expect(loadProgress().school).toEqual({ boards: 3, words: 24, hints: 2, asked: 3, right: 2 })

    localStorage.setItem(
      'biblico-v3-progress',
      JSON.stringify({
        version: 3,
        current: garden.id,
        completed: [],
        boards: {},
        school: { boards: 'três', words: -4, hints: 1.5, asked: null, right: 2 },
      })
    )
    expect(loadProgress().school).toEqual({ boards: 0, words: 0, hints: 0, asked: 0, right: 2 })
  })
})
