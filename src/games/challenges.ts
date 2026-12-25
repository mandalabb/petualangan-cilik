import { chooseOptions, randomInt } from './random'
import { shuffle } from '../core/engine'

export const colors = [
  ['red', 'Merah', '#c72549'],
  ['blue', 'Biru', '#2279ba'],
  ['yellow', 'Kuning', '#ffce38'],
  ['green', 'Hijau', '#2b8d4a'],
  ['purple', 'Ungu', '#7432b4'],
  ['orange', 'Jingga', '#f47722'],
]
export const subjects = {
  body: [
    ['👂', 'Mendengar musik', 'Telinga'],
    ['👁️', 'Melihat warna', 'Mata'],
    ['👃', 'Mencium bunga', 'Hidung'],
    ['👅', 'Mengecap makanan', 'Lidah'],
    ['🤚', 'Meraba permukaan', 'Kulit'],
  ],
  recycle: [
    ['🍌', 'Kulit pisang', 'Sisa makanan'],
    ['🍃', 'Daun kering', 'Sisa makanan'],
    ['📄', 'Kertas bersih', 'Kertas'],
    ['📦', 'Kardus kering', 'Kertas'],
    ['🧴', 'Botol plastik kosong', 'Plastik'],
    ['🥤', 'Gelas plastik bersih', 'Plastik'],
  ],
  habitat: [
    ['🦧', 'Orangutan', 'Pohon hutan'],
    ['🐟', 'Ikan badut', 'Terumbu karang'],
    ['🐢', 'Penyu hijau', 'Laut dangkal'],
    ['🐊', 'Buaya muara', 'Muara sungai'],
    ['🐯', 'Harimau sumatra', 'Lantai hutan'],
    ['🦀', 'Kepiting bakau', 'Hutan bakau'],
  ],
}
export const floatObjects = [
  ['🪨', 'Batu padat', false],
  ['🪵', 'Kayu kering', true],
  ['🧊', 'Es batu', true],
  ['🪙', 'Koin logam', false],
  ['🍎', 'Apel utuh', true],
  ['🧱', 'Batu bata', false],
] as const
export const englishSpelling = [
  ['🐱', 'kucing', 'cat'],
  ['🐶', 'anjing', 'dog'],
  ['🚗', 'mobil', 'car'],
  ['⚽', 'bola', 'ball'],
  ['🐟', 'ikan', 'fish'],
  ['🌳', 'pohon', 'tree'],
  ['🍎', 'apel', 'apple'],
  ['🍌', 'pisang', 'banana'],
  ['🌺', 'bunga', 'flower'],
  ['🐰', 'kelinci', 'rabbit'],
]
const symbols = ['🔵', '🔺', '🟨', '💚', '⭐']
export function trainRounds(level: number) {
  return Array.from({ length: 3 + level }, (_, i) => {
    const step = (i % 2 ? -1 : 1) * (level + 1)
    const start = randomInt(13) + 14
    const sequence = Array.from({ length: 5 }, (_, j) => start + j * step)
    const slot = 1 + randomInt(3)
    const answer = sequence[slot]
    return {
      id: 'train-' + i,
      sequence,
      slot,
      answer,
      options: chooseOptions(answer, [answer + 1, answer - 1, answer + 2, answer - 2], 3 + level),
    }
  })
}
export function patternRounds(level: number) {
  return Array.from({ length: 3 + level }, (_, i) => {
    const options = shuffle(symbols).slice(0, 3 + level)
    const [a, b, c] = options
    const unit = level === 0 ? [a, b] : level === 1 ? [a, a, b] : [a, b, c, b]
    return {
      id: 'pattern-' + i,
      sequence: [...unit, ...unit, ...unit.slice(0, i % unit.length)],
      answer: unit[i % unit.length],
      options,
    }
  })
}
export function mazeGrid(level: number) {
  const size = 4 + level
  const open = new Set([0])
  let x = 0,
    y = 0
  while (x < size - 1 || y < size - 1) {
    if (x === size - 1 || (y < size - 1 && Math.random() < 0.5)) y++
    else x++
    open.add(y * size + x)
  }
  for (let i = 1; i < size * size - 1; i++) if (Math.random() < 0.26) open.add(i)
  return { size, open }
}
