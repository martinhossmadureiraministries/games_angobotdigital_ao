import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { line, snapLine, type Game } from '../utils/board'

type Props = {
  game: Game
  /** Casas que a dica está a mostrar. */
  hint: number[]
  onTouch: () => void
  /** Devolve falso se as casas marcadas não formarem nenhuma palavra do nível. */
  onMark: (path: number[]) => boolean
}

const ARROWS: Record<string, [number, number]> = {
  ArrowRight: [1, 0],
  ArrowLeft: [-1, 0],
  ArrowDown: [0, 1],
  ArrowUp: [0, -1],
}

export function Board({ game, hint, onTouch, onMark }: Props) {
  const { letters, size, found } = game
  const [selection, setSelection] = useState<number[]>([])
  const [wrong, setWrong] = useState(false)
  /** Primeira letra já escolhida, quando se marca por toques ou pelo teclado. */
  const [anchor, setAnchor] = useState(-1)
  const [cursor, setCursor] = useState(0)
  const grid = useRef<HTMLDivElement>(null)
  const dragFrom = useRef(-1)
  const wrongTimer = useRef(0)

  useEffect(() => {
    grid.current?.focus({ preventScroll: true })
    return () => clearTimeout(wrongTimer.current)
  }, [])

  function clear() {
    clearTimeout(wrongTimer.current)
    dragFrom.current = -1
    setAnchor(-1)
    setSelection([])
    setWrong(false)
  }

  function mark(path: number[]) {
    clear()
    if (onMark(path)) return
    setWrong(true)
    setSelection(path)
    wrongTimer.current = window.setTimeout(clear, 320)
  }

  /** Um toque escolhe a primeira letra; o seguinte, noutra casa alinhada, fecha a palavra. */
  function choose(cell: number) {
    const path = anchor >= 0 ? line(anchor, cell, size) : []
    if (path.length > 1) return mark(path)
    if (anchor === cell) return clear()
    setAnchor(cell)
    setSelection([cell])
  }

  /** Posição do dedo em casas: 0 é o centro da primeira coluna ou linha. */
  function locate(e: PointerEvent) {
    const tiles = grid.current!.querySelectorAll('.tile')
    const first = tiles[0].getBoundingClientRect()
    const last = tiles[tiles.length - 1].getBoundingClientRect()
    const at = (pos: number, from: number, to: number, side: number) =>
      ((pos - from - side / 2) / (to - from)) * (size - 1)
    return {
      x: at(e.clientX, first.left, last.left, first.width),
      y: at(e.clientY, first.top, last.top, first.height),
    }
  }

  function dragPath(e: PointerEvent) {
    const { x, y } = locate(e)
    const from = dragFrom.current
    return snapLine(from, x - (from % size), y - Math.floor(from / size), size)
  }

  function down(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const { x, y } = locate(e)
    const inside = (v: number) => Math.min(size - 1, Math.max(0, Math.round(v)))
    clearTimeout(wrongTimer.current)
    setWrong(false)
    dragFrom.current = inside(x) + inside(y) * size
    setCursor(dragFrom.current)
    setSelection([dragFrom.current])
    onTouch()
  }

  function move(e: PointerEvent) {
    if (!e.isPrimary || dragFrom.current < 0) return
    const path = dragPath(e)
    setSelection((old) => (old.length === path.length && old.at(-1) === path.at(-1) ? old : path))
  }

  function up(e: PointerEvent) {
    if (!e.isPrimary || dragFrom.current < 0) return
    const from = dragFrom.current
    const path = dragPath(e)
    dragFrom.current = -1
    // Nenhuma palavra tem duas letras: um deslize tão curto é um toque com o dedo a fugir.
    if (path.length > 2) mark(path)
    else choose(from)
  }

  function key(e: KeyboardEvent) {
    const arrow = ARROWS[e.key]
    if (arrow) {
      e.preventDefault()
      const x = Math.min(size - 1, Math.max(0, (cursor % size) + arrow[0]))
      const y = Math.min(size - 1, Math.max(0, Math.floor(cursor / size) + arrow[1]))
      setCursor(x + y * size)
      if (anchor >= 0) setSelection(line(anchor, x + y * size, size))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (e.repeat) return
      onTouch()
      choose(cursor)
    } else if (e.key === 'Escape' && anchor >= 0) {
      // Primeiro larga a letra escolhida; só o Esc seguinte sai do nível.
      e.preventDefault()
      clear()
    }
  }

  const done = new Set(Object.values(found).flat())
  const look = (cell: number) => {
    if (selection.includes(cell)) return wrong ? 'bad' : 'active'
    if (cell === hint[0]) return 'hint hint-first'
    if (hint.includes(cell)) return 'hint'
    return done.has(cell) ? 'done' : ''
  }

  return (
    <div className="wood board" style={{ '--n': size } as CSSProperties}>
      <div
        ref={grid}
        className="gridbox"
        role="grid"
        tabIndex={0}
        aria-label={`Tabuleiro de ${size} por ${size} letras. Usa as setas para andar e Enter para marcar a primeira e a última letra de uma palavra.`}
        aria-activedescendant={`casa-${cursor}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={clear}
        onKeyDown={key}
      >
        {Array.from({ length: size }, (_, row) => (
          <div key={row} role="row">
            {letters.slice(row * size, (row + 1) * size).map((letter, column) => {
              const cell = row * size + column
              return (
                <div
                  key={cell}
                  id={`casa-${cell}`}
                  role="gridcell"
                  aria-selected={selection.includes(cell)}
                  className={`tile ${look(cell)} ${cell === cursor ? 'cursor' : ''}`}
                >
                  {letter}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
