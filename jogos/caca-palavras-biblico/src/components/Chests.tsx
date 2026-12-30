import { Check, Coins, Gift, Lightbulb, Lock, Sparkles } from 'lucide-react'
import { CHESTS, goldenCard, prizeLabel, prizeShort, type ChestDef } from '../data/chests'
import { levels } from '../data/levels'
import { chestStatus, type Progress } from '../utils/progress'
import { Dialog } from './Dialog'

const PRIZE_ICON = { moedas: Coins, dicas: Lightbulb, cartao: Sparkles }

/** Os dez baús da Aventura, por baixo do caminho das etapas. */
export function ChestRow({
  progress,
  onOpen,
}: {
  progress: Progress
  onOpen: (chest: ChestDef) => void
}) {
  return (
    <div className="chest-row">
      <h3 className="collection-sub">
        <Gift size={17} /> Baús da aventura
      </h3>
      <div className="chest-grid">
        {CHESTS.map((chest) => {
          const estado = chestStatus(progress, chest)
          const Icon = PRIZE_ICON[chest.prize.kind]
          // Cada baú fecha um grupo de quatro etapas (40 etapas, 10 baús).
          const primeiro = chest.after - levels.length / CHESTS.length + 1
          return (
            <button
              key={chest.id}
              className={`chest is-${estado}`}
              onClick={() => estado === 'pronto' && onOpen(chest)}
              aria-disabled={estado !== 'pronto'}
              aria-label={
                estado === 'aberto'
                  ? `Baú das etapas ${primeiro} a ${chest.after}, aberto: ${prizeLabel(chest.prize)}`
                  : estado === 'pronto'
                    ? `Baú das etapas ${primeiro} a ${chest.after}, pronto a abrir`
                    : `Baú das etapas ${primeiro} a ${chest.after}, fechado: conclui as etapas ${primeiro} a ${chest.after}`
              }
            >
              <span className="chest-lid">
                {estado === 'aberto' ? (
                  <Check size={20} />
                ) : estado === 'pronto' ? (
                  <Gift size={22} />
                ) : (
                  <Lock size={18} />
                )}
              </span>
              <strong>
                {primeiro}–{chest.after}
              </strong>
              <span className="chest-prize">
                {estado === 'fechado' ? (
                  'Conclui as etapas'
                ) : (
                  <>
                    <Icon size={14} /> {prizeShort(chest.prize)}
                  </>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** Aviso depois de abrir o baú: diz o que saiu. */
export function ChestPrizeText({ chest }: { chest: ChestDef }) {
  const { prize } = chest
  if (prize.kind !== 'cartao') {
    return (
      <p>
        Saíram <strong>{prizeLabel(prize)}</strong>.
      </p>
    )
  }
  const card = goldenCard(prize.card)
  return (
    <>
      <p>
        Saiu um <strong>cartão dourado</strong>. Fica na colecção para sempre:
      </p>
      <blockquote>
        <p>«{card?.verse}»</p>
        <cite>{card?.ref}</cite>
      </blockquote>
    </>
  )
}

/** O aviso que aparece logo depois de abrir o baú. */
export function ChestDialog({ chest, onClose }: { chest: ChestDef; onClose: () => void }) {
  return (
    <Dialog
      title="Baú aberto!"
      art={<Gift size={56} color="#c98a0c" />}
      onClose={onClose}
      onBack={onClose}
    >
      <ChestPrizeText chest={chest} />
      <button className="green" onClick={onClose}>
        Está bem
      </button>
    </Dialog>
  )
}
