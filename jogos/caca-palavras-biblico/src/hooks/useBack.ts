import { App as NativeApp } from '@capacitor/app'
import { useEffect, useEffectEvent } from 'react'

/**
 * Liga a tecla Esc e o botão Voltar do Android à mesma acção. `onBack` devolve falso quando
 * já não há para onde voltar; nesse caso o Android manda o jogo para segundo plano.
 */
export function useBack(onBack: () => boolean) {
  const back = useEffectEvent(onBack)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      e.preventDefault()
      back()
    }
    window.addEventListener('keydown', onKey)
    const button = NativeApp.addListener('backButton', () => {
      if (!back()) void NativeApp.minimizeApp()
    })
    return () => {
      window.removeEventListener('keydown', onKey)
      void button.then((listener) => listener.remove())
    }
  }, [])
}
