import { useEffect, useEffectEvent, useRef, useSyncExternalStore } from 'react'

const onVisibility = (notify: () => void) => {
  document.addEventListener('visibilitychange', notify)
  return () => document.removeEventListener('visibilitychange', notify)
}

/**
 * Chama `onSecond` por cada segundo de jogo. Pára quando `running` é falso e quando o jogo
 * deixa de estar à vista (chamada, outra aplicação, ecrã bloqueado, janela minimizada).
 */
export function useClock(running: boolean, onSecond: () => void) {
  const visible = useSyncExternalStore(onVisibility, () => !document.hidden)
  const tick = useEffectEvent(onSecond)
  /** Milissegundos já passados do segundo actual; não se perdem ao pausar. */
  const elapsed = useRef(0)

  useEffect(() => {
    if (!running || !visible) return
    let last = performance.now()
    const count = () => {
      const now = performance.now()
      // Se o aparelho adormeceu entretanto, esse salto não é tempo de jogo.
      elapsed.current += Math.min(now - last, 1000)
      last = now
    }
    const timer = setInterval(() => {
      count()
      if (elapsed.current < 1000) return
      elapsed.current -= 1000
      tick()
    }, 100)
    return () => {
      clearInterval(timer)
      count()
    }
  }, [running, visible])
}
