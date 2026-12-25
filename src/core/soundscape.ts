export type Scene = 'home' | 'apple' | 'memory' | 'english' | 'planet' | 'safari' | 'base'
type Soundscape = { music?: string; ambience?: string }
export const soundscapes: Record<Scene, Soundscape> = {
  home: { music: '/audio/rimba.mp3' }, apple: {}, memory: {}, english: {}, planet: {}, safari: {}, base: {},
}
