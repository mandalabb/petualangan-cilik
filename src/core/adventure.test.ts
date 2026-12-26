import 'fake-indexeddb/auto'
import { expect, it } from 'vitest'
import { dayKey, missionCount, rank, recommendation, type Session } from './adventure'
import { claim, createProgress, equip, migrate, purchase, reward } from './progress'
import { progressStore } from './storage'

const profile = { name: 'Ari', avatar: '🐯' } as const
const session: Session = {
  game: 'apple',
  date: new Date().toISOString(),
  seconds: 15,
  level: 1,
  first: 4,
  correct: 4,
  attempts: 4,
  hints: 0,
}
it('keeps original v2 stars and does not synthesize activity', () => {
  const data = migrate({ version: 2, profile, games: { apple: { completed: 3, stars: 4 } } })
  expect(data).toMatchObject({
    version: 3,
    profile,
    games: { apple: { completed: 3, stars: 4 } },
    sessions: {},
    coins: 0,
    xp: 0,
  })
})
it('deduplicates concurrent awards and claims in one database transaction', async () => {
  await progressStore(() => createProgress(profile))
  const entry = { id: 'test-1', session }
  await Promise.all([1, 2].map(() => progressStore((p) => reward(p!, 'apple', entry))))
  await Promise.all([1, 2].map(() => progressStore((p) => claim(p!, 'daily', dayKey()))))
  expect(await progressStore()).toMatchObject({
    coins: 8,
    xp: 15,
    games: { apple: { completed: 1, stars: 1 } },
    claims: ['daily:' + dayKey()],
  })
})
it('tracks mission criteria and does not count abandoned sessions', () => {
  expect(missionCount('cards', [{ ...session, game: 'memory', correct: 5 }], 0)).toBe(5)
  expect(
    missionCount(
      'math',
      [
        { ...session, game: 'shop' },
        { ...session, abandoned: true },
      ],
      0,
    ),
  ).toBe(1)
  expect(missionCount('leaves', [], 3)).toBe(3)
  expect(claim(createProgress(profile), 'math').coins).toBe(0)
})
it('buys inventory once and equips only owned objects', () => {
  const spare = { ...createProgress(profile), coins: 10 }
  const bought = purchase(spare, 'lantern')
  expect(purchase(bought, 'lantern')).toBe(bought)
  expect(purchase(bought, 'rug')).toBe(bought)
  expect(equip(bought, 'rug')).toBe(bought)
  expect(equip(bought, 'lantern').equipped).toEqual(['lantern'])
  expect(migrate(bought)).toEqual(bought)
})
it('sets a maximum level and all title boundaries', () => {
  expect([0, 125, 250, 375, 500].map((x) => rank(x).level)).toEqual([1, 6, 11, 16, 21])
  expect(rank(9999)).toEqual({ level: 25, title: 'Penjaga Nusantara' })
})
it('recommends per game from first answers, retries, and hints', () => {
  expect(recommendation([session, session], 'apple')).toBe(2)
  expect(recommendation([session, session], 'shop')).toBe(0)
  expect(recommendation([{ ...session, first: 1, attempts: 8, hints: 3 }], 'apple')).toBe(0)
  expect(recommendation([{ ...session, attempts: 10 }, session], 'apple')).toBe(1)
})
