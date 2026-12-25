export type Scene = 'home' | 'apple' | 'memory' | 'english' | 'planet' | 'safari' | 'base'
type Soundscape = { music?: string; ambience?: string }
export const soundscapes: Record<Scene, Soundscape> = {
  home: { music: '/audio/rimba.mp3' },
  apple: { ambience: '/audio/stream.mp3' },
  memory: {},
  english: { ambience: '/audio/stream.mp3' },
  planet: {},
  safari: { ambience: '/audio/stream.mp3' },
  base: { music: '/audio/rimba.mp3', ambience: '/audio/stream.mp3' },
}
