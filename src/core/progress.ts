import { avatars, gameIds, type Avatar, type GameId, type Profile } from './worlds'

type RecordGame = { completed: number; stars: number }
export interface Progress {
  version: 2
  profile: Profile
  games: Partial<Record<GameId, RecordGame>>
}
export function createProgress(profile: Profile): Progress {
  return { version: 2, profile, games: {} }
}

export function reward(data: Progress, id: GameId): Progress {
  const current = data.games[id] ?? { completed: 0, stars: 0 }
  return {
    ...data,
    games: { ...data.games, [id]: { completed: current.completed + 1, stars: current.stars + 1 } },
  }
}
export function totalStars(data: Progress) {
  return Object.values(data.games).reduce((sum, game) => sum + game.stars, 0)
}
function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw Error('Format tidak sesuai.')
  return value as Record<string, unknown>
}
function count(value: unknown) {
  if (
    typeof value !== 'number' ||
    !Number.isSafeInteger(value) ||
    value < 0 ||
    value > 1_000_000_000
  )
    throw Error('Jumlah tidak valid.')
  return value
}

export function migrate(raw: unknown): Progress {
  const value = object(raw)
  if (value.version !== 1 && value.version !== 2) throw Error('Versi data tidak didukung.')
  const { name, avatar } = object(value.profile)
  if (
    typeof name !== 'string' ||
    !name.trim() ||
    name.length > 16 ||
    typeof avatar !== 'string' ||
    !Object.hasOwn(avatars, avatar)
  )
    throw Error('Profil tidak valid.')
  const data = createProgress({ name: name.trim(), avatar: avatar as Avatar })
  // V1 only tracked completions. Each finished round was worth one star.
  const legacy = value.version === 1
  const records = object(legacy ? value.completions : value.games)
  for (const [key, record] of Object.entries(records)) {
    if (!gameIds.includes(key as GameId)) throw Error('Permainan tidak dikenal.')
    const entry = legacy ? { completed: record, stars: record } : object(record)
    data.games[key as GameId] = { completed: count(entry.completed), stars: count(entry.stars) }
  }
  return data
}
