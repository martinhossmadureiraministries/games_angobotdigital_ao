import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App'
import { levels } from './data/levels'
import { QUESTIONS } from './data/questions'
import { clean } from './utils/board'
import { formatClock } from './utils/format'
import { loadProgress } from './utils/progress'

const android = vi.hoisted(() => ({ back: () => {}, minimize: vi.fn() }))
vi.mock('@capacitor/app', () => ({
  App: {
    addListener: async (_event: string, listener: () => void) => {
      android.back = listener
      return { remove: async () => {} }
    },
    minimizeApp: android.minimize,
  },
}))

// A primeira e a segunda histórias dão o par «jogar»/«abrir a seguinte».
const [garden, ark] = levels
const TILE = 40

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole('button', { name }))
const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms))
const grid = () => screen.getByRole('grid')
const saved = (id = garden.id) => loadProgress().boards[id]
const dialog = (name: string) => within(screen.getByRole('dialog', { name }))

function openGame() {
  render(<App />)
  pass(3000)
  click(/^(Jogar|Continuar) nível/)
}

function drag(from: number, to: number, slip = 0) {
  const at = (cell: number, dy = 0) => ({
    isPrimary: true,
    button: 0,
    clientX: ((cell % 10) + 0.5) * TILE,
    clientY: (Math.floor(cell / 10) + 0.5) * TILE + dy,
  })
  fireEvent.pointerDown(grid(), at(from))
  fireEvent.pointerMove(grid(), at(to, slip))
  fireEvent.pointerUp(grid(), at(to, slip))
}

function hide(hidden: boolean) {
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
  fireEvent(document, new Event('visibilitychange'))
}

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers()
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  // Sem navegador não há medidas: cada casa passa a ter 40 por 40.
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const cell = Number(this.id.replace('casa-', ''))
    return new DOMRect((cell % 10) * TILE, Math.floor(cell / 10) * TILE, TILE, TILE)
  })
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

test('a abertura e o início dizem quem fez o jogo', () => {
  render(<App />)
  expect(screen.getByAltText('AngoBot Digital AO')).toBeTruthy()
  pass(3000)
  click('Desenvolvido por AngoBot Digital AO')
  expect(screen.getByText(/Almeida Revista e Corrigida, 1911/)).toBeTruthy()
  expect(screen.getByText(/Peregrino Angobot/)).toBeTruthy()
})

test('joga-se um nível inteiro a arrastar, mesmo com o dedo a fugir', () => {
  openGame()
  for (const path of saved().paths) drag(path[0], path.at(-1)!, 0.4 * TILE)
  const won = dialog('Nível concluído!')
  expect(won.getByText(`«${garden.verse}»`)).toBeTruthy()
  fireEvent.click(won.getByRole('button', { name: 'Avançar para o nível 2' }))
  expect(loadProgress()).toMatchObject({ current: ark.id, completed: [garden.id] })
})

test('também se joga por toques e com o teclado', () => {
  openGame()
  const [first, second] = saved().paths
  drag(first[0], first[0])
  drag(first.at(-1)!, first.at(-1)!)
  expect(Object.keys(saved().found)).toEqual(['0'])

  const go = (from: number, to: number) => {
    const press = (key: string, times: number) => {
      for (let i = 0; i < times; i++) fireEvent.keyDown(grid(), { key })
    }
    const dx = (to % 10) - (from % 10)
    const dy = Math.floor(to / 10) - Math.floor(from / 10)
    press(dx > 0 ? 'ArrowRight' : 'ArrowLeft', Math.abs(dx))
    press(dy > 0 ? 'ArrowDown' : 'ArrowUp', Math.abs(dy))
    press('Enter', 1)
  }
  go(first.at(-1)!, second[0])
  go(second[0], second.at(-1)!)
  expect(Object.keys(saved().found)).toEqual(['0', '1'])
})

test('o tempo só conta com o jogo à vista e sem diálogos', () => {
  openGame()
  pass(2000)
  expect(screen.getByText(formatClock(garden.timeLimit - 2))).toBeTruthy()
  hide(true)
  pass(60_000)
  hide(false)
  expect(screen.getByText(formatClock(garden.timeLimit - 2))).toBeTruthy()
  click('Como jogar')
  pass(60_000)
  expect(screen.getByText(formatClock(garden.timeLimit - 2))).toBeTruthy()
  fireEvent.click(dialog('Como jogar').getByRole('button', { name: 'Percebi' }))
  pass(1000)
  expect(screen.getByText(formatClock(garden.timeLimit - 3))).toBeTruthy()
})

test('abrir e fechar a ajuda depressa não congela o tempo', () => {
  openGame()
  for (let i = 0; i < 4; i++) {
    pass(500)
    click('Como jogar')
    fireEvent.click(dialog('Como jogar').getByRole('button', { name: 'Percebi' }))
  }
  expect(screen.getByText(formatClock(garden.timeLimit - 2))).toBeTruthy()
})

test('quando o tempo acaba, dá para tentar outra vez', () => {
  openGame()
  pass(garden.timeLimit * 1000)
  fireEvent.click(dialog('O tempo acabou!').getByRole('button', { name: 'Tentar outra vez' }))
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(saved().timeLeft).toBe(garden.timeLimit)
})

test('cada dica mostra uma palavra diferente', () => {
  openGame()
  for (let i = 0; i < 3; i++) {
    click(/^Dica/)
    pass(5000)
  }
  expect(new Set(saved().hinted).size).toBe(3)
  expect(screen.getByRole<HTMLButtonElement>('button', { name: /^Dica/ }).disabled).toBe(true)
})

test('Voltar do Android e Esc fecham primeiro o que está por cima', () => {
  openGame()
  click('Recomeçar o nível')
  act(() => android.back())
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(grid()).toBeTruthy()
  click('Opções')
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(grid()).toBeTruthy()
  act(() => android.back())
  expect(screen.queryByRole('grid')).toBeNull()
  expect(android.minimize).not.toHaveBeenCalled()
  act(() => android.back())
  expect(android.minimize).toHaveBeenCalledOnce()
})

test('dados estragados nunca dão um ecrã em branco', () => {
  localStorage.setItem(
    'biblico-v2-progress',
    JSON.stringify({ current: 0, completed: [], boards: { 0: { letters: ['A'], paths: [[0]] } } })
  )
  openGame()
  expect(within(grid()).getAllByRole('gridcell')).toHaveLength(100)
})

test('um nível bloqueado explica o que falta', () => {
  render(<App />)
  pass(3000)
  click(/^Clássico/)
  click(/David e Golias/)
  // David e Golias já não é o terceiro: a mensagem segue a posição nova.
  const i = levels.findIndex((level) => level.id === 'david-e-golias')
  expect(screen.getByRole('alert').textContent).toBe(
    `Conclui o nível ${i} para abrires o nível ${i + 1}.`
  )
})

test('o menu mostra os quatro modos', () => {
  render(<App />)
  pass(3000)
  for (const nome of [/^Aventura/, /^Clássico/, /^Desafio/, /^Diário/]) {
    expect(screen.getByRole('button', { name: nome })).toBeTruthy()
  }
})

test('a aventura só abre a etapa seguinte depois da anterior', () => {
  render(<App />)
  pass(3000)
  click(/^Aventura/)
  click(/^Etapa 3:/)
  expect(screen.getByRole('alert').textContent).toBe('Conclui a etapa 2 para abrires a etapa 3.')
})

test('o desafio dá um minuto e mostra a pontuação no fim', () => {
  render(<App />)
  pass(3000)
  click(/^Desafio/)
  expect(screen.getByText('DESAFIO')).toBeTruthy()
  expect(screen.getByText('1:00')).toBeTruthy()
  pass(60_000)
  const fim = dialog('Acabou o tempo')
  expect(fim.getByText(/Encontraste/)).toBeTruthy()
})

test('o diário é o mesmo tabuleiro durante o dia', () => {
  render(<App />)
  pass(3000)
  click(/^Diário/)
  expect(screen.getByText('DIÁRIO')).toBeTruthy()
  const letras = grid().textContent
  click('Voltar ao início')
  pass(500)
  click(/^Diário/)
  expect(grid().textContent).toBe(letras)
})

test('com o cronómetro desligado o tempo não acaba', () => {
  render(<App />)
  pass(3000)
  fireEvent.click(screen.getAllByRole('button', { name: 'Opções' }).at(-1)!)
  fireEvent.click(screen.getByRole('switch', { name: 'Cronómetro' }))
  fireEvent.click(screen.getAllByRole('button', { name: 'Voltar' }).at(-1)!)
  click(/^(Jogar|Continuar) nível/)
  expect(screen.getByText(/Sem cronómetro/)).toBeTruthy()
  pass(10 * 60_000)
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(grid()).toBeTruthy()
})

test('a palavra bónus dá uma dica e não fecha o nível', () => {
  openGame()
  const bónus = saved().bonus ?? []
  expect(bónus.length).toBeGreaterThan(1)
  drag(bónus[0], bónus.at(-1)!)
  expect(screen.getByText(/Palavra bónus! Ganhaste uma dica\./)).toBeTruthy()
  expect(screen.queryByRole('dialog')).toBeNull()
  expect(grid()).toBeTruthy()
  expect(saved().bonus).toEqual(bónus)
})

test('o peregrino só veste as roupas que já abriu', () => {
  render(<App />)
  pass(3000)
  click('Peregrino')
  expect(screen.getByRole('button', { name: /Peregrino, escolhida/ })).toBeTruthy()
  const pastor = screen.getByRole('button', { name: /Pastor, faltam 30 estrelas/ })
  fireEvent.click(pastor)
  expect(loadProgress().outfit).toBe('peregrino')
})

test('a colecção começa vazia e mostra os cartões por ganhar em cinzento', () => {
  render(<App />)
  pass(3000)
  click('Colecção')
  expect(screen.getByText('0 / 49')).toBeTruthy()
  expect(document.querySelectorAll('.verse-card.is-locked')).toHaveLength(49)
  expect(screen.getByText(/Ainda não há dias de Diário/)).toBeTruthy()
  fireEvent.click(screen.getAllByRole('button', { name: 'Voltar' }).at(-1)!)
  expect(screen.getByText('Escolhe o teu modo')).toBeTruthy()
})

test('o nível concluído deixa o cartão a cores na colecção', () => {
  const [garden] = levels
  localStorage.setItem(
    'biblico-v3-progress',
    JSON.stringify({
      version: 3,
      current: garden.id,
      completed: [garden.id],
      stars: { [garden.id]: 3 },
      boards: {},
    })
  )
  render(<App />)
  pass(3000)
  click('Colecção')
  expect(screen.getByText('1 / 49')).toBeTruthy()
  expect(document.querySelectorAll('.verse-card.is-locked')).toHaveLength(48)
  expect(screen.getByText(garden.name)).toBeTruthy()
  expect(screen.getByText(`«${garden.verse}»`)).toBeTruthy()
})

test('o baú abre quando as quatro primeiras etapas estão feitas', () => {
  const feitas = levels.slice(0, 4)
  localStorage.setItem(
    'biblico-v3-progress',
    JSON.stringify({
      version: 3,
      current: levels[4].id,
      completed: feitas.map((level) => level.id),
      stars: Object.fromEntries(feitas.map((level) => [level.id, 3])),
      boards: {},
    })
  )
  render(<App />)
  pass(3000)
  click(/^Aventura/)

  const fechado = screen.getByRole('button', { name: /Baú das etapas 1 a 4, pronto a abrir/ })
  fireEvent.click(fechado)
  const aviso = dialog('Baú aberto!')
  expect(aviso.getByText(/15 moedas/)).toBeTruthy()
  fireEvent.click(aviso.getByRole('button', { name: 'Está bem' }))

  const depois = loadProgress()
  expect(depois.chests).toEqual(['bau-1'])
  // 12 estrelas dão 120 moedas, mais as 15 do baú.
  expect(depois.coins).toBe(135)
  expect(screen.getByRole('button', { name: /Baú das etapas 1 a 4, aberto/ })).toBeTruthy()
})

test('sem dicas, compra-se uma por moedas', () => {
  localStorage.setItem(
    'biblico-v3-progress',
    JSON.stringify({ version: 3, current: garden.id, completed: [], boards: {}, coins: 100 })
  )
  openGame()
  for (const restantes of [2, 1, 0]) {
    click(`Dica ${restantes + 1}`)
    expect(screen.getByRole('button', { name: `Dica ${restantes}` })).toBeTruthy()
    pass(5000)
  }
  fireEvent.click(screen.getByRole('button', { name: 'Comprar uma dica por 20 moedas' }))
  expect(screen.getByRole('button', { name: 'Dica 1' })).toBeTruthy()
  expect(loadProgress().coins).toBe(80)
})

test('a escola não tem cronómetro e acaba com pergunta e resumo', async () => {
  const [garden] = levels
  // Procura cada palavra da lista no tabuleiro que está à frente.
  function caminho(letters: string[], word: string, size = 10) {
    const direcoes = [
      [1, 0], [0, 1], [1, 1], [1, -1],
      [-1, 0], [0, -1], [-1, -1], [-1, 1],
    ]
    for (let inicio = 0; inicio < letters.length; inicio++) {
      for (const [dx, dy] of direcoes) {
        let x = inicio % size
        let y = Math.floor(inicio / size)
        const casas: number[] = []
        for (let k = 0; k < word.length; k++) {
          if (x < 0 || y < 0 || x >= size || y >= size) break
          casas.push(y * size + x)
          x += dx
          y += dy
        }
        if (casas.length === word.length && casas.map((c) => letters[c]).join('') === word) return casas
      }
    }
    return []
  }

  render(<App />)
  pass(3000)
  click(/^Escola/)
  click(/^História 1:/)
  expect(screen.getByText(/Sem cronómetro/)).toBeTruthy()

  const letras = within(grid())
    .getAllByRole('gridcell')
    .map((casa) => casa.textContent ?? '')
  for (const word of garden.words) {
    const path = caminho(letras, clean(word))
    expect(path.length, `não achei ${word} no tabuleiro`).toBe(clean(word).length)
    drag(path[0], path[path.length - 1])
  }

  const pergunta = dialog('Pergunta da história')
  expect(pergunta.getByText(QUESTIONS[garden.id].ask)).toBeTruthy()
  const certa = QUESTIONS[garden.id].options[QUESTIONS[garden.id].right]
  const opcoes = pergunta.getAllByRole('button')
  fireEvent.click(opcoes.find((botao) => botao.textContent?.trim() !== certa)!)
  expect(pergunta.getByRole('status').textContent).toContain('A resposta certa era')
  fireEvent.click(pergunta.getByRole('button', { name: 'Continuar' }))

  const resumo = dialog('Resumo da aula')
  expect(resumo.getByText(/8 de 8 palavras/)).toBeTruthy()
  expect(resumo.getByText(/Pergunta errada/)).toBeTruthy()
  expect(loadProgress().school).toEqual({ boards: 1, words: 8, hints: 0, asked: 1, right: 0 })

  // O resumo copia-se para o professor.
  const copiar = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: copiar }, configurable: true })
  fireEvent.click(resumo.getByRole('button', { name: /Partilhar com o professor/ }))
  await act(async () => {
    await Promise.resolve()
  })
  expect(copiar).toHaveBeenCalledOnce()
  expect(copiar.mock.calls[0][0]).toContain('Modo Escola')
  expect(resumo.getByRole('status').textContent).toContain('Resumo copiado')

  click('Outra história')
  expect(screen.getByText('Modo Escola')).toBeTruthy()
})
