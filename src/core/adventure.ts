import { catalog, type GameId } from './worlds'

export const titles = [
  'Petualang Pemula',
  'Penjelajah Muda',
  'Detektif Cilik',
  'Penjelajah Hebat',
  'Penjaga Nusantara',
]
export function rank(xp: number) {
  const level = Math.min(25, Math.floor(xp / 25) + 1)
  return { level, title: titles[Math.floor((level - 1) / 5)] }
}

export type Session = {
  game: GameId
  date: string
  abandoned?: boolean
  seconds: number
  level: number
  first: number
  correct: number
  attempts: number
  hints: number
}
export const dayKey = (date = new Date()) => {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function recommendation(sessions: Session[], game: GameId) {
  const recent = sessions
    .filter((s) => !s.abandoned && s.game === game && s.correct > 0)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-3)
  const last = recent.at(-1)
  if (!last) return 0
  const atLevel = recent.filter((s) => s.level === last.level)
  const needsPractice = last.first / last.correct < 0.55 || last.hints > last.correct / 2
  const ready =
    atLevel.length >= 2 &&
    atLevel.every((s) => s.first / s.correct >= 0.8 && s.attempts <= s.correct + 1 && !s.hints)
  return Math.max(0, Math.min(2, last.level + (needsPractice ? -1 : ready ? 1 : 0)))
}
export const missions = {
  math: { kind: 'Wilayah', title: 'Tuntaskan dua permainan matematika', target: 2, coins: 8 },
  cards: { kind: 'Permainan', title: 'Temukan lima pasangan kartu', target: 5, coins: 8 },
  words: {
    kind: 'Kemampuan',
    title: 'Cocokkan lima kata Inggris dengan gambarnya',
    target: 5,
    coins: 8,
  },
  animals: { kind: 'Wilayah', title: 'Cocokkan tiga satwa Indonesia', target: 3, coins: 6 },
  leaves: {
    kind: 'Dunia nyata',
    title: 'Temukan tiga bentuk daun bersama orang dewasa',
    target: 3,
    coins: 7,
  },
  daily: { kind: 'Harian', title: 'Selesaikan satu permainan hari ini', target: 1, coins: 5 },
} as const
export type Mission = keyof typeof missions
export const missionIds = Object.keys(missions) as Mission[]
export const catalogItems = {
  lantern: { name: 'Lentera', icon: '🏮', price: 8, kind: 'base' },
  plant: { name: 'Pot pakis', icon: '🪴', price: 10, kind: 'base' },
  rug: { name: 'Karpet pelangi', icon: '🌈', price: 12, kind: 'base' },
  scarf: { name: 'Syal petualang', icon: '🧣', price: 9, kind: 'avatar' },
  hat: { name: 'Topi penjelajah', icon: '👒', price: 12, kind: 'avatar' },
  bow: { name: 'Pita sahabat', icon: '🎀', price: 7, kind: 'pet' },
  bell: { name: 'Kalung lonceng', icon: '🔔', price: 11, kind: 'pet' },
} as const
export type Item = keyof typeof catalogItems
export const petTypes = {
  elephant: { label: 'Gajah', icon: '🐘' },
  tiger: { label: 'Harimau', icon: '🐯' },
  rabbit: { label: 'Kelinci', icon: '🐰' },
} as const
export type PetType = keyof typeof petTypes
export type Pet = { type: PetType; name: string; plays: number; treats: number }
export function missionCount(id: Mission, sessions: Session[], leaves: number, day = dayKey()) {
  sessions = sessions.filter((s) => !s.abandoned)
  switch (id) {
    case 'math':
      return sessions.filter((s) => catalog[s.game].region === 'apple').length
    case 'cards':
      return sessions.filter((s) => s.game === 'memory').reduce((n, s) => n + s.correct, 0)
    case 'words':
      return sessions.filter((s) => s.game === 'english').reduce((n, s) => n + s.correct, 0)
    case 'animals':
      return sessions.filter((s) => s.game === 'safari').reduce((n, s) => n + s.correct, 0)
    case 'leaves':
      return leaves
    case 'daily':
      return sessions.filter((s) => dayKey(new Date(s.date)) === day).length
  }
}
export const claimKey = (id: Mission, day = dayKey()) => (id === 'daily' ? 'daily:' + day : id)
