import { choices, shuffle } from '../core/engine'
export const words = [
  ['apple', '🍎', 'apel'],
  ['banana', '🍌', 'pisang'],
  ['cat', '🐱', 'kucing'],
  ['dog', '🐶', 'anjing'],
  ['fish', '🐟', 'ikan'],
  ['ball', '⚽', 'bola'],
  ['car', '🚗', 'mobil'],
  ['tree', '🌳', 'pohon'],
  ['butterfly', '🦋', 'kupu-kupu'],
  ['flower', '🌺', 'bunga'],
  ['rabbit', '🐰', 'kelinci'],
  ['elephant', '🐘', 'gajah'],
]
export const sky = [
  ['Matahari', '☀', 'Aku bintang yang menghangatkan Bumi.', 'Cahayaku membantu tumbuhan tumbuh.'],
  [
    'Bulan',
    '🌕',
    'Aku mengelilingi Bumi dan tampak sabit atau bulat.',
    'Aku memantulkan cahaya Matahari.',
  ],
  ['Bumi', '🌎', 'Aku planet tempat kita tinggal.', 'Laut menutupi sebagian besar permukaanku.'],
  [
    'Saturnus',
    '🪐',
    'Aku planet dengan cincin lebar yang tampak jelas.',
    'Cincinku terbuat dari banyak keping es dan batu.',
  ],
  ['Mars', 'mars', 'Aku dijuluki planet merah.', 'Debu berkarat membuatku tampak merah.'],
  [
    'Jupiter',
    'jupiter',
    'Aku planet terbesar di Tata Surya.',
    'Bintik merah besarku adalah badai raksasa!',
  ],
]
export function quiz(bank: string[][], length: number) {
  return shuffle(bank)
    .slice(0, length)
    .map((entry) => ({ entry, options: choices(entry, bank) }))
}
export const animals = [
  {
    name: 'Orangutan',
    position: 'left',
    habitat: 'Pohon tinggi',
    home: '🌳',
    food: 'Buah',
    meal: '🍌',
    facts: [
      'Orangutan hidup di Sumatra dan Kalimantan.',
      'Orangutan membuat sarang dari ranting di pohon.',
      'Orangutan ikut menyebarkan biji buah di hutan.',
    ],
  },
  {
    name: 'Harimau sumatra',
    position: 'center',
    habitat: 'Lantai hutan',
    home: '🌿',
    food: 'Daging',
    meal: '🥩',
    facts: [
      'Pola belang tiap harimau berbeda.',
      'Belang membantu harimau bersembunyi di semak.',
      'Harimau berburu rusa dan babi hutan.',
    ],
  },
  {
    name: 'Penyu hijau',
    position: 'right',
    habitat: 'Laut',
    home: '🌊',
    food: 'Lamun',
    meal: '🍃',
    facts: [
      'Penyu bernapas dengan paru-paru.',
      'Penyu hidup di laut dan bertelur di pantai.',
      'Penyu hijau dewasa makan lamun, tumbuhan berbunga di laut.',
    ],
  },
]
export const categories = ['Nama', 'Rumah', 'Makanan']
export function safariRounds(level = 0) {
  const order = level ? shuffle([0, 1, 2]) : [0, 1, 2]
  return order.map((i) => ({
    category: i,
    left: shuffle(animals),
    right: shuffle(animals).map((animal) => ({
      animal,
      label: [animal.name, animal.habitat, animal.food][i],
      icon: ['', animal.home, animal.meal][i],
    })),
  }))
}
export function makeDeck(level: number) {
  const icons = shuffle(['🐵', '🐸', '💎', '🌺', '🦋', '🐘', '🐟', '🍉']).slice(0, (level + 1) * 2)
  return shuffle([...icons, ...icons])
}
export function appleRounds(level: number) {
  const totals = shuffle(
    Array.from({ length: level === 0 ? 6 : 9 }, (_, i) => i + (level === 1 ? 2 : 1)),
  ).slice(0, 4)
  return totals.map((total) => {
    const b =
      level === 0 ? 0 : 1 + Math.floor(Math.random() * (level === 1 ? total - 1 : 10 - total))
    const a = level === 1 ? total - b : total + b
    return {
      a,
      b,
      total,
      options: choices(
        total,
        Array.from({ length: 5 }, (_, i) => Math.max(1, Math.min(6, total - 2)) + i),
      ),
    }
  })
}
