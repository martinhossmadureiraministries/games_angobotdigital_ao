import { Sparkle } from 'lucide-react'
import { useEffect, useEffectEvent } from 'react'
import logo from '../assets/angobot.webp'
import bible from '../assets/biblia.png'

/** Tem de durar o mesmo que a animação fillBar, no index.css. */
const DURATION = 2800

export function Splash({ onDone }: { onDone: () => void }) {
  const done = useEffectEvent(onDone)
  useEffect(() => {
    const timer = setTimeout(done, DURATION)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section className="splash-screen" onClick={onDone}>
      <div className="splash-rays" />
      <div className="splash-card wood">
        <div className="paper splash-paper">
          <div className="splash-emblem">
            <img src={bible} alt="" />
            <Sparkle className="splash-spark s1" />
            <Sparkle className="splash-spark s2" />
          </div>
          <div className="splash-title">
            <h1 className="hero-title">
              <span>
                Caça-Palavras <b>Bíblico</b>
              </span>
            </h1>
            <p className="splash-sub">Aventuras da Palavra em 3D</p>
            <div className="splash-bar">
              <div />
            </div>
            <p className="splash-hint">Toca para entrar</p>
          </div>
          <div className="splash-credit">
            <p>Desenvolvido por</p>
            <img src={logo} alt="AngoBot Digital AO" />
          </div>
        </div>
      </div>
    </section>
  )
}
