import type { TimerPace } from '../data/levels'

export type GameOptions = {
  sound: boolean
  timerPace: TimerPace
  urgentAlerts: boolean
  /** Sem cronómetro não há tempo a acabar: joga-se com calma. */
  timed: boolean
  /** Vibração curta ao encontrar palavras, no telemóvel. */
  vibrate: boolean
}

const KEY = 'biblico-v2-options'
const DEFAULTS: GameOptions = {
  sound: true,
  timerPace: 'normal',
  urgentAlerts: true,
  timed: true,
  vibrate: true,
}
const PACES: TimerPace[] = ['relaxed', 'normal', 'blitz']

export function loadOptions(): GameOptions {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return {
      sound: typeof raw?.sound === 'boolean' ? raw.sound : DEFAULTS.sound,
      timerPace: PACES.includes(raw?.timerPace) ? raw.timerPace : DEFAULTS.timerPace,
      urgentAlerts:
        typeof raw?.urgentAlerts === 'boolean' ? raw.urgentAlerts : DEFAULTS.urgentAlerts,
      timed: typeof raw?.timed === 'boolean' ? raw.timed : DEFAULTS.timed,
      vibrate: typeof raw?.vibrate === 'boolean' ? raw.vibrate : DEFAULTS.vibrate,
    }
  } catch {
    return DEFAULTS
  }
}

export function saveOptions(options: GameOptions) {
  try {
    localStorage.setItem(KEY, JSON.stringify(options))
  } catch {
    /* sem espaço ou sem permissão */
  }
}
