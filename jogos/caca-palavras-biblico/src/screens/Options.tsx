import { ArrowLeft } from 'lucide-react'
import type { TimerPace } from '../data/levels'
import type { GameOptions } from '../utils/options'

const PACES: { id: TimerPace; title: string; desc: string }[] = [
  { id: 'relaxed', title: 'Alargado', desc: '+30 segundos por nível' },
  { id: 'normal', title: 'Normal', desc: 'O tempo de cada nível' },
  { id: 'blitz', title: 'Relâmpago', desc: '−20 segundos por nível' },
]

function Toggle({ label, on, onClick }: { label: string; on: boolean; onClick: () => void }) {
  return (
    <button
      className={`toggle-btn ${on ? 'on' : ''}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onClick}
    >
      {on ? 'Ligado' : 'Desligado'}
    </button>
  )
}

type Props = {
  options: GameOptions
  onChange: (patch: Partial<GameOptions>) => void
  onReset: () => void
  onBack: () => void
}

export function Options({ options, onChange, onReset, onBack }: Props) {
  return (
    <section className="options-wrap">
      <div className="wood options-panel">
        <div className="paper options-paper">
          <div className="options-head">
            <h2>Opções do jogo</h2>
            <p>Som, ritmo do cronómetro e progresso.</p>
          </div>

          <div className="options-list">
            <div className="option-row">
              <div>
                <h3>Efeitos sonoros</h3>
                <p>Sons ao marcar letras, acertar palavras e terminar níveis.</p>
              </div>
              <Toggle
                label="Efeitos sonoros"
                on={options.sound}
                onClick={() => onChange({ sound: !options.sound })}
              />
            </div>

            <div className="option-row">
              <div>
                <h3>Avisos nos últimos segundos</h3>
                <p>O tempo pulsa nos últimos 12 segundos e apita nos últimos 5.</p>
              </div>
              <Toggle
                label="Avisos nos últimos segundos"
                on={options.urgentAlerts}
                onClick={() => onChange({ urgentAlerts: !options.urgentAlerts })}
              />
            </div>

            <div className="option-row">
              <div>
                <h3>Vibração</h3>
                <p>Um toque curto ao encontrar palavras, ao errar e ao pedir uma dica.</p>
              </div>
              <Toggle
                label="Vibração"
                on={options.vibrate}
                onClick={() => onChange({ vibrate: !options.vibrate })}
              />
            </div>

            <div className="option-row">
              <div>
                <h3>Cronómetro</h3>
                <p>
                  Desligado, o tempo não conta e não há «acabou o tempo». As estrelas passam a
                  depender só das dicas.
                </p>
              </div>
              <Toggle
                label="Cronómetro"
                on={options.timed}
                onClick={() => onChange({ timed: !options.timed })}
              />
            </div>

            <div className={`option-block ${options.timed ? '' : 'is-off'}`}>
              <h3>Ritmo do cronómetro</h3>
              <p>Vale para os próximos tabuleiros. O que está a meio fica com o tempo que tinha.</p>
              <div className="pace-grid">
                {PACES.map((pace) => (
                  <button
                    key={pace.id}
                    className={`pace-btn ${options.timerPace === pace.id ? 'active' : ''}`}
                    aria-pressed={options.timerPace === pace.id}
                    onClick={() => onChange({ timerPace: pace.id })}
                  >
                    <strong>{pace.title}</strong>
                    <span>{pace.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="option-row danger-row">
              <div>
                <h3>Apagar o progresso</h3>
                <p>Volta ao nível 1 e bloqueia os outros.</p>
              </div>
              <button className="orange small-btn" onClick={onReset}>
                Apagar tudo
              </button>
            </div>
          </div>

          <button className="green panel-foot" onClick={onBack}>
            <ArrowLeft size={20} /> Voltar
          </button>
        </div>
      </div>
    </section>
  )
}
