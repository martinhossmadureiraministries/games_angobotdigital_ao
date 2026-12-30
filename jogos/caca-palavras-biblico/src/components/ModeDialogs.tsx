import { House, RotateCcw, Sunrise, Timer, Coins } from 'lucide-react'
import { BIBLE, type LevelDef } from '../data/levels'
import { Dialog } from './Dialog'
import { useOutfit } from './Outfit'

/** Fim de um Desafio de 60 segundos. */
export function ChallengeDialog({
  won,
  found,
  total,
  best,
  onAgain,
  onHome,
}: {
  won: boolean
  found: number
  total: number
  best: number
  onAgain: () => void
  onHome: () => void
}) {
  const { foto } = useOutfit()
  const record = found >= best && found > 0
  return (
    <Dialog
      title={won ? 'Desafio cumprido!' : 'Acabou o tempo'}
      art={<img className="mascot" src={foto} alt="" />}
      onBack={onHome}
    >
      <p className="modal-lead">
        Encontraste <strong>{found}</strong> de {total} palavras num minuto.
      </p>
      <div className="score-row">
        <span>
          <Timer size={16} /> Melhor: <strong>{best}</strong>
        </span>
        {record && <span className="record-tag">Novo recorde!</span>}
      </div>
      <div className="modal-stack">
        <button className="green" onClick={onAgain}>
          <RotateCcw size={20} /> Outra vez
        </button>
        <button className="orange" onClick={onHome}>
          <House size={20} /> Voltar ao início
        </button>
      </div>
    </Dialog>
  )
}

/** Fim do tabuleiro do dia. */
export function DailyDialog({
  level,
  won,
  found,
  total,
  streak,
  onAgain,
  onHome,
}: {
  level: LevelDef
  won: boolean
  found: number
  total: number
  streak: number
  onAgain: () => void
  onHome: () => void
}) {
  const { foto } = useOutfit()
  return (
    <Dialog
      title={won ? 'Diário de hoje concluído!' : 'O dia ainda não acabou'}
      art={<img className="mascot" src={foto} alt="" />}
      onBack={onHome}
    >
      <p className="modal-lead">
        {won
          ? `Encontraste as ${total} palavras do Diário de hoje.`
          : `Ficaste com ${found} de ${total} palavras. Podes tentar outra vez.`}
      </p>
      <div className="score-row">
        <span>
          <Sunrise size={16} /> Dias seguidos: <strong>{streak}</strong>
        </span>
        <span>
          <Coins size={16} /> O dia vale 5 moedas e um cartão
        </span>
      </div>
      <blockquote>
        <p>«{level.verse}»</p>
        <cite>
          {level.ref} <abbr title={BIBLE.full}>({BIBLE.short})</abbr>
        </cite>
      </blockquote>
      <div className="modal-stack">
        {!won && (
          <button className="green" onClick={onAgain}>
            <RotateCcw size={20} /> Tentar outra vez
          </button>
        )}
        <button className="orange" onClick={onHome}>
          <House size={20} /> Voltar ao início
        </button>
      </div>
    </Dialog>
  )
}
