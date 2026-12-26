export type Scene = 'home' | 'apple' | 'memory' | 'english' | 'planet' | 'safari' | 'base'
type Soundscape = { music?: string; ambience?: string }
export const soundscapes: Record<Scene, Soundscape> = {
  home: { music: '/audio/rimba.mp3' },
  apple: { music: '/audio/apple.mp3', ambience: '/audio/stream.mp3' },
  memory: { music: '/audio/memory.mp3', ambience: '/audio/cave.mp3' },
  english: { music: '/audio/english.mp3', ambience: '/audio/shore.mp3' },
  planet: { music: '/audio/planet.mp3', ambience: '/audio/lab.mp3' },
  safari: { music: '/audio/safari.mp3', ambience: '/audio/stream.mp3' },
  base: { music: '/audio/base.mp3', ambience: '/audio/stream.mp3' },
}
