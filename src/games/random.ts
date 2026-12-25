import { shuffle } from '../core/engine'
export const randomInt = (max: number) => Math.floor(Math.random() * max)
export function chooseOptions<T>(answer: T, pool: T[], length: number) {
  return shuffle([
    answer,
    ...shuffle([...new Set(pool)].filter((x) => x !== answer)).slice(0, length - 1),
  ])
}
