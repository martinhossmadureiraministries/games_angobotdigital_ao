/** Vibração curta no telemóvel. Sem suporte, não faz nada. */

export function vibrate(pattern: number | number[], enabled = true) {
  if (!enabled) return
  try {
    navigator.vibrate?.(pattern)
  } catch {
    /* o aparelho não deixa vibrar */
  }
}
