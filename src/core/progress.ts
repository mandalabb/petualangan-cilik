import {
  catalogItems,
  claimKey,
  missionCount,
  missionIds,
  missions,
  petTypes,
  type Item,
  type Mission,
  type Pet,
  type Session,
} from './adventure'
import { avatars, gameIds, type Avatar, type GameId, type Profile } from './worlds'

type RecordGame = { completed: number; stars: number }
export interface Progress {
  version: 3
  coins: number
  xp: number
  sessions: Record<string, Session>
  claims: string[]
  leaves: number
  items: Item[]
  equipped: Item[]
  pet?: Pet
  profile: Profile
  games: Partial<Record<GameId, RecordGame>>
}
export function createProgress(profile: Profile): Progress {
  return {
    version: 3,
    profile,
    games: {},
    coins: 0,
    xp: 0,
    sessions: {},
    claims: [],
    leaves: 0,
    items: [],
    equipped: [],
  }
}

export function reward(
  data: Progress,
  id: GameId,
  entry?: { id: string; session: Session },
): Progress {
  if (entry && Object.hasOwn(data.sessions, entry.id)) return data
  const current = data.games[id] ?? { completed: 0, stars: 0 }
  return {
    ...data,
    coins: data.coins + 3,
    xp: data.xp + 10,
    sessions: entry ? { ...data.sessions, [entry.id]: entry.session } : data.sessions,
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
  if (value.version !== 1 && value.version !== 2 && value.version !== 3)
    throw Error('Versi data tidak didukung.')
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
  if (value.version !== 3) return data
  data.coins = count(value.coins)
  data.xp = count(value.xp)
  data.leaves = count(value.leaves)
  if (data.leaves > 3) throw Error('Catatan daun tidak valid.')
  for (const [key, rawSession] of Object.entries(object(value.sessions))) {
    const entry = object(rawSession)
    if (
      !/^[a-zA-Z0-9-]{1,64}$/.test(key) ||
      Object.hasOwn(Object.prototype, key) ||
      !gameIds.includes(entry.game as GameId) ||
      typeof entry.date !== 'string' ||
      !Number.isFinite(Date.parse(entry.date))
    )
      throw Error('Sesi tidak valid.')
    const [seconds, level, first, correct, attempts, hints] = [
      'seconds',
      'level',
      'first',
      'correct',
      'attempts',
      'hints',
    ].map((k) => count(entry[k]))
    if (
      (entry.abandoned !== undefined && entry.abandoned !== true) ||
      level > 2 ||
      first > correct ||
      correct > attempts ||
      hints > attempts
    )
      throw Error('Hasil sesi tidak valid.')
    data.sessions[key] = {
      game: entry.game as GameId,
      date: entry.date,
      seconds,
      level,
      first,
      correct,
      attempts,
      hints,
      ...(entry.abandoned ? { abandoned: true } : {}),
    }
  }
  data.claims = strings(
    value.claims,
    (key) =>
      missionIds.some((id) => id !== 'daily' && id === key) ||
      /^daily:\d{4}-\d{2}-\d{2}$/.test(key),
  )
  data.items = strings(value.items, (key) => Object.hasOwn(catalogItems, key)) as Item[]
  data.equipped = strings(value.equipped, (key) => data.items.includes(key as Item)) as Item[]
  if (value.pet !== undefined) {
    const pet = object(value.pet)
    if (
      typeof pet.type !== 'string' ||
      !Object.hasOwn(petTypes, pet.type) ||
      typeof pet.name !== 'string' ||
      !pet.name.trim() ||
      pet.name.length > 16
    )
      throw Error('Peliharaan tidak valid.')
    data.pet = {
      type: pet.type as Pet['type'],
      name: pet.name.trim(),
      plays: count(pet.plays),
      treats: count(pet.treats),
    }
  }
  return data
}
function strings(value: unknown, valid: (key: string) => boolean): string[] {
  if (
    !Array.isArray(value) ||
    value.some((key) => typeof key !== 'string' || !valid(key)) ||
    new Set(value).size !== value.length
  )
    throw Error('Daftar tidak valid.')
  return value
}
export function claim(data: Progress, mission: Mission, day?: string) {
  const key = claimKey(mission, day)
  const task = missions[mission]
  if (
    data.claims.includes(key) ||
    missionCount(mission, Object.values(data.sessions), data.leaves, day) < task.target
  )
    return data
  return { ...data, claims: [...data.claims, key], coins: data.coins + task.coins, xp: data.xp + 5 }
}
export function purchase(data: Progress, item: Item) {
  const cost = catalogItems[item].price
  if (data.items.includes(item) || data.coins < cost) return data
  return { ...data, items: [...data.items, item], coins: data.coins - cost }
}
export function equip(data: Progress, item: Item) {
  if (!data.items.includes(item)) return data
  if (data.equipped.includes(item))
    return { ...data, equipped: data.equipped.filter((id) => id !== item) }
  const kind = catalogItems[item].kind
  const previous =
    kind === 'base' ? data.equipped : data.equipped.filter((id) => catalogItems[id].kind !== kind)
  return { ...data, equipped: [...previous, item] }
}
export function badges(data: Progress) {
  return [
    totalStars(data) >= 1 && 'Bintang Pertama',
    totalStars(data) >= 5 && 'Bintang Rimba',
    Object.keys(data.games).filter((key) => data.games[key as GameId]?.completed).length >= 5 &&
      'Penjelajah Lima Permainan',
    data.claims.length >= 1 && 'Sahabat Misi',
    data.pet && data.pet.plays >= 3 && 'Teman Satwa',
  ].filter((label): label is string => typeof label === 'string')
}
