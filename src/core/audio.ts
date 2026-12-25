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

export function stopSpeech() {
  window.speechSynthesis?.cancel()
}
export function pronounce(word: string, unavailable: () => void) {
  try {
    const voice = window.speechSynthesis
      ?.getVoices()
      .find((v) => v.localService && /^en[-_]/i.test(v.lang))
    if (!voice) {
      unavailable()
      return
    }
    stopSpeech()
    const speech = new SpeechSynthesisUtterance(word)
    speech.voice = voice
    speech.lang = voice.lang
    speech.rate = 0.8
    speech.onerror = (event) => {
      if (!['canceled', 'interrupted'].includes(event.error)) unavailable()
    }
    window.speechSynthesis.speak(speech)
  } catch {
    unavailable()
  }
}
