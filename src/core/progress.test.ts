import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { createProgress, migrate, reward, totalStars } from './progress'
import { progressStore } from './storage'
const profile = { name: 'Ayu', avatar: '🐸' } as const
const initial = createProgress(profile)
it('preserves independent results without mutating input', () => {
  const result = reward(reward(reward(initial, 'apple'), 'memory'), 'apple')
  expect(totalStars(initial)).toBe(0)
  expect(totalStars(result)).toBe(3)
  expect(result.games.apple?.completed).toBe(2)
  expect(migrate(JSON.parse(JSON.stringify(result)))).toEqual(result)
})
it('upgrades version 1', () => {
  expect(migrate({ version: 1, profile, completions: { planet: 1 } })).toEqual({
    ...initial,
    games: { planet: { completed: 1, stars: 1 } },
  })
})
it.each([
  null,
  {},
  { ...initial, version: 4 },
  { ...initial, profile: { ...profile, name: ' ' } },
  { ...initial, profile: { ...profile, avatar: 'constructor' } },
  { ...initial, games: { other: 1 } },
  { ...initial, games: { apple: { completed: -1, stars: 1 } } },
  { ...initial, games: { apple: { completed: 1, stars: 0.5 } } },
])('rejects invalid backup %#', (value) => {
  expect(() => migrate(value)).toThrow()
})
it('serializes concurrent rewards and rolls back invalid writes', async () => {
  expect(await progressStore()).toBeUndefined()
  await progressStore(() => initial)
  await Promise.all([1, 2].map(() => progressStore((data) => reward(data!, 'planet'))))
  await expect(progressStore(() => createProgress({ ...profile, name: '' }))).rejects.toThrow()
  expect((await progressStore())?.games.planet?.stars).toBe(2)
})
