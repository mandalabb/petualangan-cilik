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
let spoken: { audio: HTMLAudioElement; detach: () => void } | undefined
let narrationPlayer: HTMLAudioElement | undefined
const loops = new Map<'music' | 'ambience', HTMLAudioElement>()
const startingLoops = new WeakSet<HTMLAudioElement>()

function releaseVoice() {
  const previous = spoken
  spoken = undefined
  previous?.detach()
  previous?.audio.pause()
}

function sync() {
  const audible = unlocked && mix.sound && mix.master > 0 && !document.hidden
  if (!audible || !mix.voice) releaseVoice()

  const voice = spoken?.audio
  const ducking = voice && !voice.paused && !voice.ended ? 0.22 : 1
  if (voice) voice.volume = mix.master * mix.voice

  for (const kind of ['music', 'ambience'] as const) {
    const url = soundscapes[scene][kind]
    let player = loops.get(kind)
    if (!url || !audible || !mix.music) {
      if (player && !player.paused) player.pause()
      if (!url && player?.hasAttribute('src')) {
        player.removeAttribute('src')
        player.load()
      }
      continue
    }
    if (!player) {
      player = new Audio()
      player.loop = true
      player.preload = 'none'
      loops.set(kind, player)
    }
    if (player.getAttribute('src') !== url) {
      player.pause()
      player.src = url
      startingLoops.delete(player)
    }
    const volume = mix.master * mix.music * ducking * (kind === 'ambience' ? 0.5 : 1)
    if (player.volume !== volume) player.volume = volume
    if (player.paused && !startingLoops.has(player)) {
      const activePlayer = player
      startingLoops.add(activePlayer)
      void activePlayer
        .play()
        .catch(() => {})
        .finally(() => startingLoops.delete(activePlayer))
    }
  }
}

export function configureAudio(next: Mix) {
  mix = next
  if ((!mix.sound || !mix.master || !mix.effects) && context?.state === 'running')
    void context.suspend().catch(() => {})
  sync()
}
export function audioScene(next: Scene) {
  if (scene === next) return
  releaseVoice()
  scene = next
  sync()
}
export function activateAudio() {
  if (
    unlocked &&
    !Array.from(loops.values()).some((player) => player.paused && player.hasAttribute('src'))
  )
    return
  unlocked = true
  sync()
}
export function syncAudioVisibility() {
  if (document.hidden && context?.state === 'running') void context.suspend().catch(() => {})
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
    oscillator.onended = () => {
      oscillator.disconnect()
      gain.disconnect()
    }
    oscillator.start(t)
    oscillator.stop(t + 0.2)
  } catch {
    // Audio is optional.
  }
}
export function pop() {
  effect('correct')
}

export function stopVoice() {
  if (!spoken) return
  releaseVoice()
  sync()
}

function canPlayVoice() {
  return unlocked && mix.sound && mix.voice > 0 && mix.master > 0 && !document.hidden
}

export async function playWord(audio: HTMLAudioElement) {
  if (!canPlayVoice()) return false
  releaseVoice()
  const listeners = new AbortController()
  const playback = { audio, detach: () => listeners.abort() }
  spoken = playback
  const settle = () => {
    if (spoken === playback && (audio.paused || audio.ended || audio.error)) stopVoice()
  }
  for (const event of ['pause', 'ended', 'error']) {
    audio.addEventListener(event, settle, { signal: listeners.signal })
  }
  audio.addEventListener('playing', sync, { signal: listeners.signal })
  audio.volume = mix.master * mix.voice
  audio.currentTime = 0
  try {
    const started = audio.play()
    sync()
    await started
    return spoken === playback
  } catch {
    if (spoken === playback) stopVoice()
    return false
  }
}

export function narrate(clip: string) {
  if (!canPlayVoice()) return Promise.resolve(false)
  narrationPlayer ??= new Audio()
  narrationPlayer.preload = 'none'
  const url = '/voice/' + clip + '.mp3'
  if (narrationPlayer.getAttribute('src') !== url) {
    if (spoken?.audio === narrationPlayer) releaseVoice()
    narrationPlayer.src = url
  }
  return playWord(narrationPlayer)
}

export function answerSound(correct: boolean) {
  effect(correct ? 'correct' : 'retry')
  void narrate(correct ? 'correct' : 'retry')
}
