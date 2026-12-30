let audio: AudioContext | undefined

export function tone(notes: number[], enabled = true, gainLevel = 0.08) {
  if (!enabled) return
  try {
    audio ??= new AudioContext()
    audio.resume()
    const ac = audio
    notes.forEach((hz, i) => {
      const o = ac.createOscillator()
      const g = ac.createGain()
      const t = ac.currentTime + i * 0.09
      o.frequency.value = hz
      o.connect(g)
      g.connect(ac.destination)
      g.gain.setValueAtTime(gainLevel, t)
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28)
      o.start(t)
      o.stop(t + 0.3)
    })
  } catch {
    /* sound unavailable */
  }
}
