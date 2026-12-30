import { AlertTriangle, ChevronRight, Clock, House, RotateCcw, Star } from 'lucide-react'
import { useOutfit } from './Outfit'
import { BIBLE, DIFFICULTIES, type LevelDef } from '../data/levels'
import { formatClock, wordCount } from '../utils/format'
import { Dialog } from './Dialog'

type Closable = { onClose: () => void }

export function HelpDialog({ onClose }: Closable) {
  const { foto } = useOutfit()
  return (
    <Dialog
      title="Como jogar"
      art={<img className="mascot" src={foto} alt="" />}
      onClose={onClose}
      onBack={onClose}
    >
      <p>
        Sou o Peregrino Angobot. Arrasta da primeira à última letra de uma palavra, ou toca numa
        ponta e depois na outra.
      </p>
      <p>
        As palavras aparecem sem acentos e em várias direcções. Nos níveis mais difíceis, algumas
        estão ao contrário.
      </p>
      <p className="keyboard-help">
        No teclado: as setas andam, Enter marca a primeira e a última letra, Esc volta atrás.
      </p>
      <button className="green" onClick={onClose}>
        Percebi
      </button>
    </Dialog>
  )
}

export function RestartDialog({
  level,
  onClose,
  onRestart,
}: Closable & { level: LevelDef; onRestart: () => void }) {
  return (
    <Dialog title="Recomeçar o nível?" onClose={onClose} onBack={onClose}>
      <p>
        Recebes um tabuleiro novo, o tempo completo e {DIFFICULTIES[level.difficulty].hints} dicas.
      </p>
      <button className="green" onClick={onRestart}>
        Novo tabuleiro
      </button>
    </Dialog>
  )
}

export function ResetDialog({ onClose, onReset }: Closable & { onReset: () => void }) {
  return (
    <Dialog
      title="Apagar o progresso?"
      art={<AlertTriangle size={52} color="#c95b0c" />}
      onClose={onClose}
      onBack={onClose}
    >
      <p>Só o nível 1 fica desbloqueado e não dá para recuperar o que apagares.</p>
      <div className="modal-stack">
        <button className="orange" onClick={onReset}>
          Sim, apagar
        </button>
        <button className="green" onClick={onClose}>
          Cancelar
        </button>
      </div>
    </Dialog>
  )
}

export function TimeoutDialog({
  level,
  missing,
  onRetry,
  onHome,
}: {
  level: LevelDef
  missing: number
  onRetry: () => void
  onHome: () => void
}) {
  return (
    <Dialog
      title="O tempo acabou!"
      art={<Clock size={56} color="#c9461a" />}
      onBack={onHome}
    >
      <p>
        {missing === 1 ? 'Faltou' : 'Faltaram'} {wordCount(missing)} em{' '}
        <strong>{level.name}</strong>. Tenta outra vez com um tabuleiro novo.
      </p>
      <div className="modal-stack">
        <button className="green" onClick={onRetry}>
          <RotateCcw size={20} /> Tentar outra vez
        </button>
        <button className="orange" onClick={onHome}>
          <House size={20} /> Voltar ao início
        </button>
      </div>
    </Dialog>
  )
}

export function WonDialog({
  level,
  timeLeft,
  stars,
  timed = true,
  next,
  onNext,
  onLevels,
  onHome,
}: {
  level: LevelDef
  timeLeft: number
  /** Estrelas ganhas nesta conclusão, de 1 a 3. */
  stars?: number
  /** Falso quando se joga sem cronómetro. */
  timed?: boolean
  /** Número do nível seguinte, ou nada se este for o último. */
  next?: number
  onNext: () => void
  onLevels: () => void
  onHome: () => void
}) {
  const { foto } = useOutfit()
  return (
    <Dialog
      title={next ? 'Nível concluído!' : 'Concluíste todos os níveis!'}
      art={<img className="mascot" src={foto} alt="" />}
      onBack={onHome}
    >
      {!!stars && (
        <div className="won-stars" aria-label={`${stars} de 3 estrelas`}>
          {[1, 2, 3].map((star) => (
            <Star key={star} className={star <= stars ? 'on' : ''} size={26} aria-hidden="true" />
          ))}
        </div>
      )}
      <div className="won-meta">
        <span>Dificuldade: {DIFFICULTIES[level.difficulty].label}</span>
        {timed && <span>Tempo que sobrou: {formatClock(timeLeft)}</span>}
      </div>
      <blockquote>
        <p>«{level.verse}»</p>
        <cite>
          {level.ref} <abbr title={BIBLE.full}>({BIBLE.short})</abbr>
        </cite>
      </blockquote>
      <div className="modal-stack">
        <button className="green" onClick={next ? onNext : onLevels}>
          {next ? `Avançar para o nível ${next}` : 'Ver os níveis'}
          <ChevronRight />
        </button>
        <button className="orange" onClick={onHome}>
          <House size={20} /> Voltar ao início
        </button>
      </div>
    </Dialog>
  )
}
