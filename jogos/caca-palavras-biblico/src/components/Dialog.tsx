import { X } from 'lucide-react'
import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'

type Props = {
  title: string
  /** Imagem ou ícone por cima do título. */
  art?: ReactNode
  /** Se existir, o diálogo tem um X e fecha ao tocar fora. */
  onClose?: () => void
  /** O navegador pediu para fechar (por exemplo, o Voltar do Chrome no telemóvel). */
  onBack: () => void
  children: ReactNode
}

/** Usa o <dialog> do navegador: prende o foco cá dentro e devolve-o ao fechar. */
export function Dialog({ title, art, onClose, onBack, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLElement>('.green')?.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.()
      }}
      onCancel={(e) => {
        e.preventDefault()
        onBack()
      }}
      onClose={(e) => {
        if (!e.currentTarget.open) onBack()
      }}
    >
      <div className="modal-body">
        {onClose && (
          <button className="close" aria-label="Fechar" onClick={onClose}>
            <X />
          </button>
        )}
        {art && <div className="modal-art">{art}</div>}
        <div className="modal-text">
          <h2 id={titleId}>{title}</h2>
          {children}
        </div>
      </div>
    </dialog>
  )
}
