import { ArrowLeft, CircleHelp, House, Settings, Sparkle, Volume2, VolumeX } from 'lucide-react'
import bible from '../assets/biblia.png'

type Props = {
  screen: string
  /** Nível a decorrer: ocupa o lugar do título nos ecrãs mais baixos. */
  story?: { number: number; name: string }
  sound: boolean
  onHome: () => void
  onBack: () => void
  onOptions: () => void
  onSound: () => void
  onHelp: () => void
}

export function Header({ screen, story, sound, onHome, onBack, onOptions, onSound, onHelp }: Props) {
  const optionsButton = (
    <button className="round" aria-label="Opções" onClick={onOptions}>
      <Settings />
    </button>
  )
  return (
    <header>
      {screen === 'home' ? (
        optionsButton
      ) : screen === 'game' ? (
        <button className="round" aria-label="Voltar ao início" onClick={onHome}>
          <House />
        </button>
      ) : (
        <button className="round" aria-label="Voltar" onClick={onBack}>
          <ArrowLeft />
        </button>
      )}

      <h1>
        <img src={bible} alt="" />
        <span className="app-name">
          Caça-Palavras <b>Bíblico</b>
        </span>
        <Sparkle className="spark" />
      </h1>
      {story && (
        <p className="story-name">
          <span>Nível {story.number}</span>
          {story.name}
        </p>
      )}

      <nav>
        {screen === 'game' && optionsButton}
        <button
          className="round"
          aria-label={sound ? 'Desligar o som' : 'Ligar o som'}
          onClick={onSound}
        >
          {sound ? <Volume2 /> : <VolumeX />}
        </button>
        <button className="round" aria-label="Como jogar" onClick={onHelp}>
          <CircleHelp />
        </button>
      </nav>
    </header>
  )
}
