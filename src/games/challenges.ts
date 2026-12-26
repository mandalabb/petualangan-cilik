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
    ['🥕', 'Potongan wortel', 'Sisa makanan'],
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
  {
    id: 'stone',
    label: 'Batu granit',
    floats: false,
    explanation: 'Granit lebih rapat daripada air, jadi batu turun ke dasar.',
  },
  {
    id: 'pine',
    label: 'Balok pinus kering',
    floats: true,
    explanation: 'Pinus kering lebih ringan daripada air dengan ukuran yang sama.',
  },
  {
    id: 'ice',
    label: 'Es batu',
    floats: true,
    explanation: 'Es lebih renggang daripada air cair. Sebagian es muncul di atas air.',
  },
  {
    id: 'coin',
    label: 'Koin logam padat',
    floats: false,
    explanation: 'Koin lebih rapat daripada air, jadi koin turun ke dasar.',
  },
  {
    id: 'apple',
    label: 'Apel utuh',
    floats: true,
    explanation: 'Ada banyak ruang kecil berisi udara di dalam apel. Apel ini terapung.',
  },
  {
    id: 'brick',
    label: 'Batu bata padat',
    floats: false,
    explanation: 'Bata padat lebih rapat daripada air, jadi bata turun ke dasar.',
  },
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
export const patternLabels = {
  '🔵': 'Lingkaran biru',
  '🔺': 'Segitiga merah',
  '🟨': 'Persegi kuning',
  '💚': 'Hati hijau',
  '⭐': 'Bintang',
}
const symbols = Object.keys(patternLabels) as (keyof typeof patternLabels)[]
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
