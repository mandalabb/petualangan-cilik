import { soundscapes, type Scene } from './soundscape'

export type Mix = { sound: boolean; master: number; music: number; effects: number; voice: number }
export const defaultMix: Mix = { sound: true, master: 0.8, music: 0.35, effects: 0.7, voice: 0.9 }
const tones = {
  tap: [440, 520],
  navigation: [400, 680],
  card: [550, 390],
  correct: [460, 860],
  retry: [310, 260],
  reward: [520, 1040],
  mission: [390, 1170],
  unlock: [660, 990],
  level: [300, 1200],
}
let context: AudioContext | undefined
let mix = defaultMix
let unlocked = false
let scene: Scene = 'home'
let spoken: HTMLAudioElement | undefined
let narration: SpeechSynthesisUtterance | undefined
const loops = new Map<'music' | 'ambience', HTMLAudioElement>()

function sync() {
  const audible = unlocked && mix.sound && mix.master > 0 && !document.hidden
  if (!audible) {
    spoken?.pause()
    window.speechSynthesis?.cancel()
    narration = undefined
  }
  const ducking = (spoken && !spoken.paused) || narration ? 0.22 : 1
  if (spoken) spoken.volume = mix.master * mix.voice
  for (const kind of ['music', 'ambience'] as const) {
    const url = soundscapes[scene][kind]
    let player = loops.get(kind)
    if (player && player.getAttribute('src') !== url) {
      player.pause()
      loops.delete(kind)
      player = undefined
    }
    if (!url || !audible || !mix.music) {
      player?.pause()
      continue
    }
    if (!player) {
      player = new Audio(url)
      player.loop = true
      loops.set(kind, player)
    }
    player.volume = mix.master * mix.music * ducking * (kind === 'ambience' ? 0.5 : 1)
    if (player.paused) void player.play().catch(() => {})
  }
}
export function configureAudio(next: Mix) {
  mix = next
  sync()
}
export function audioScene(next: Scene) {
  if (scene !== next) {
    spoken?.pause()
    window.speechSynthesis?.cancel()
    narration = undefined
  }
  scene = next
  sync()
}
export function activateAudio() {
  unlocked = true
  sync()
}
export function syncAudioVisibility() {
  sync()
}
export function effect(kind: keyof typeof tones) {
  if (!unlocked || !mix.sound || !mix.effects || !mix.master || document.hidden) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') void context.resume().catch(() => {})
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    const t = context.currentTime
    const [low, high] = tones[kind]
    oscillator.frequency.setValueAtTime(low, t)
    oscillator.frequency.exponentialRampToValueAtTime(high, t + 0.1)
    gain.gain.setValueAtTime(0.07 * mix.master * mix.effects, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(t)
    oscillator.stop(t + 0.2)
  } catch {
    // Audio is optional.
  }
}
export function pop() {
  effect('correct')
}

export function playWord(audio: HTMLAudioElement) {
  if (!unlocked || !mix.sound || !mix.voice || !mix.master || document.hidden) return
  spoken?.pause()
  window.speechSynthesis?.cancel()
  narration = undefined
  spoken = audio
  for (const event of ['playing', 'pause', 'ended', 'error']) audio.addEventListener(event, sync)
  audio.volume = mix.master * mix.voice
  audio.currentTime = 0
  void audio.play().then(sync, sync)
}
export function narrate(message: string) {
  if (!unlocked || !mix.sound || !mix.voice || !mix.master || document.hidden) return false
  const voice = window.speechSynthesis
    ?.getVoices()
    .find((v) => v.localService && /^id(?:-|$)/i.test(v.lang))
  if (!voice) return false
  spoken?.pause()
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(message)
  utterance.voice = voice
  utterance.lang = voice.lang
  utterance.rate = 0.85
  utterance.volume = mix.master * mix.voice
  utterance.onend = utterance.onerror = () => {
    if (narration === utterance) narration = undefined
    sync()
  }
  narration = utterance
  window.speechSynthesis.speak(utterance)
  sync()
  return true
}
