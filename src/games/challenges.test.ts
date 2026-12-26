import { it, expect } from 'vitest'
import { mazeGrid, patternRounds, trainRounds } from './challenges'

it.each([0, 1, 2])('has valid questions and a route at difficulty %i', (level) => {
  for (let i = 0; i < 30; i++) {
    for (const round of trainRounds(level)) {
      expect(round.sequence[round.slot]).toBe(round.answer)
      expect(round.options.filter((x) => x === round.answer)).toHaveLength(1)
      expect(new Set(round.options).size).toBe(3 + level)
    }
    for (const round of patternRounds(level)) expect(round.options).toContain(round.answer)
    const { size, open } = mazeGrid(level)
    const reachable = new Set([0])
    const queue = [0]
    for (const cell of queue) {
      for (const next of [
        cell - size,
        cell + size,
        cell % size ? cell - 1 : -1,
        cell % size < size - 1 ? cell + 1 : -1,
      ]) {
        if (open.has(next) && !reachable.has(next)) {
          reachable.add(next)
          queue.push(next)
        }
      }
    }
    expect(reachable.has(size ** 2 - 1)).toBe(true)
  }
})
