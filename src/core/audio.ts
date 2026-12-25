let context: AudioContext | undefined
export function pop() {
  try {
    context ??= new AudioContext()
    const oscillator = context.createOscillator(),
      gain = context.createGain()
    const t = context.currentTime
    oscillator.frequency.setValueAtTime(460, t)
    oscillator.frequency.exponentialRampToValueAtTime(860, t + 0.1)
    gain.gain.setValueAtTime(0.055, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(t)
    oscillator.stop(t + 0.2)
  } catch {
    /* Audio is optional on older devices. */
  }
}

// Autoplay can be blocked on mobile. The visible word stays tappable for replay.
export function playWord(audio: HTMLAudioElement) {
  audio.currentTime = 0
  void audio.play().catch(() => {
    /* Text remains available even if playback is blocked. */
  })
}
