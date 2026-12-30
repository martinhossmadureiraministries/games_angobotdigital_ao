import { BookOpen, Check, GraduationCap, House, Lightbulb, Share2, X } from 'lucide-react'
import { useState } from 'react'
import { useOutfit } from './Outfit'
import { Dialog } from './Dialog'
import type { Question } from '../data/questions'
import { levels, type LevelDef } from '../data/levels'
import { schoolSummary, type LastBoard } from '../utils/school'
import type { Progress } from '../utils/progress'

/** A pergunta do fim do tabuleiro. Não fecha sem responder: é a parte da aula. */
export function QuizDialog({
  level,
  question,
  onAnswer,
  onLeave,
}: {
  level: LevelDef
  question: Question
  /** `true` quando acertou. */
  onAnswer: (right: boolean) => void
  onLeave: () => void
}) {
  const [escolhida, setEscolhida] = useState<number | null>(null)
  const certa = escolhida === question.right

  return (
    <Dialog
      title="Pergunta da história"
      art={<GraduationCap size={52} color="#1d5fa8" />}
      onBack={onLeave}
    >
      <p className="modal-lead">
        {level.name} · {level.ref}
      </p>
      <p className="quiz-ask">{question.ask}</p>

      {escolhida === null ? (
        <div className="modal-stack quiz-options">
          {question.options.map((opcao, i) => (
            <button key={opcao} className="quiz-option" onClick={() => setEscolhida(i)}>
              <BookOpen size={19} /> {opcao}
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className={`quiz-result ${certa ? 'is-right' : 'is-wrong'}`} role="status">
            {certa ? (
              <>
                <Check size={18} /> Certo! {question.options[question.right]}
              </>
            ) : (
              <>
                <X size={18} /> A resposta certa era: {question.options[question.right]}
              </>
            )}
          </div>
          <button className="green" onClick={() => onAnswer(certa)}>
            {certa ? 'Ver o resumo' : 'Continuar'}
          </button>
        </>
      )}
    </Dialog>
  )
}

/** O resumo da aula, com um botão para o professor receber por texto. */
export function SchoolEndDialog({
  progress,
  last,
  onAgain,
  onHome,
}: {
  progress: Progress
  last: LastBoard
  onAgain: () => void
  onHome: () => void
}) {
  const { foto } = useOutfit()
  const [aviso, setAviso] = useState('')
  const texto = schoolSummary(progress, last)
  const nivel = levels.find((level) => level.id === last.levelId)

  async function partilhar() {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Caça-Palavras Bíblico — Escola', text: texto })
        setAviso('Resumo partilhado.')
        return
      }
      await navigator.clipboard.writeText(texto)
      setAviso('Resumo copiado. Cola-o no WhatsApp ou no email.')
    } catch {
      setAviso('Não deu para partilhar. Podes copiar o texto abaixo à mão.')
    }
  }

  return (
    <Dialog
      title="Resumo da aula"
      art={<img className="mascot" src={foto} alt="" />}
      onBack={onHome}
    >
      <p className="modal-lead">{nivel ? nivel.name : 'Tabuleiro'} · sem cronómetro</p>
      <div className="score-row">
        <span>
          <BookOpen size={16} /> {last.words} de {last.total} palavras
        </span>
        <span>
          <Lightbulb size={16} /> {last.hints} {last.hints === 1 ? 'dica' : 'dicas'}
        </span>
        <span className={last.right ? 'quiz-tag is-right' : 'quiz-tag is-wrong'}>
          Pergunta {last.right ? 'certa' : 'errada'}
        </span>
      </div>

      <p className="school-session">
        Na aula: <strong>{progress.school.boards}</strong>{' '}
        {progress.school.boards === 1 ? 'tabuleiro' : 'tabuleiros'} ·{' '}
        <strong>{progress.school.words}</strong> palavras ·{' '}
        <strong>{progress.school.right}</strong> de <strong>{progress.school.asked}</strong> perguntas
        certas
      </p>

      <pre className="school-text">{texto}</pre>
      {aviso && (
        <p className="school-note" role="status">
          {aviso}
        </p>
      )}

      <div className="modal-stack">
        <button className="green" onClick={partilhar}>
          <Share2 size={19} /> Partilhar com o professor
        </button>
        <button className="orange" onClick={onAgain}>
          <BookOpen size={19} /> Outra história
        </button>
        <button className="orange" onClick={onHome}>
          <House size={19} /> Voltar ao início
        </button>
      </div>
    </Dialog>
  )
}
