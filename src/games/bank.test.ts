import { it, expect } from 'vitest'
import { appleRounds, makeDeck, quiz, sky, words, safariRounds, animals } from './bank'
import { games } from './registry'
import { gameIds } from '../core/worlds'
it('registers all worlds', () => expect(Object.keys(games)).toEqual(gameIds))
it.each([0, 1, 2])('builds solvable decks at level %i', (level) => {
  const deck = makeDeck(level)
  expect(deck.length).toBe((level + 1) * 4)
  for (const card of deck) expect(deck.filter((x) => x === card)).toHaveLength(2)
})
it.each([0, 1, 2])('keeps apple arithmetic within ten at level %i', (level) => {
  for (let attempt = 0; attempt < 25; attempt++) {
    const questions = appleRounds(level)
    expect(new Set(questions.map((x) => x.total)).size).toBe(4)
    for (const { total, a, b, options } of questions) {
      expect(level === 1 ? a + b : a - b).toBe(total)
      expect(total).toBeGreaterThan(0)
      expect(Math.max(a, b, total, ...options)).toBeLessThanOrEqual(10)
      expect(options).toContain(total)
      expect(new Set(options).size).toBe(3)
    }
  }
})
it('offers the right picture once', () => {
  for (const bank of [sky, words])
    for (const { entry, options } of quiz(bank, bank.length)) {
      expect(options).toContain(entry)
      expect(new Set(options).size).toBe(3)
    }
})
it('pairs each animal once per category', () => {
  const rounds = safariRounds()
  expect(rounds).toHaveLength(3)
  for (const { left, right } of rounds) {
    expect(new Set(left)).toEqual(new Set(animals))
    expect(new Set(right.map((option) => option.animal))).toEqual(new Set(animals))
    expect(new Set(right.map((option) => option.label)).size).toBe(3)
  }
})
