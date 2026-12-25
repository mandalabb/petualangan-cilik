export const worlds = {
  apple: {
    name: 'Kampung Angka',
    game: 'Misi Kebun Apel',
    icon: '🍎',
    intro: 'Hitung apel di kebun.',
    levels: ['Menghitung', 'Penjumlahan', 'Pengurangan'],
  },
  memory: {
    name: 'Gua Misteri',
    game: 'Kartu Kembar',
    icon: '💎',
    intro: 'Buka dua kartu dan cari gambar yang sama.',
    levels: ['4 kartu', '8 kartu', '12 kartu'],
  },
  english: {
    name: 'English Island',
    game: 'Listen and Find',
    icon: '🌴',
    intro: 'Dengarkan atau baca kata, lalu pilih gambarnya.',
  },
  planet: {
    name: 'Laboratorium Pintar',
    game: 'Tebak Planet',
    icon: '🪐',
    intro: 'Ikuti petunjuk untuk menemukan benda langit.',
  },
  safari: {
    name: 'Hutan Nusantara',
    game: 'Safari Nusantara',
    icon: '🦧',
    intro: 'Pasangkan satwa dengan nama, rumah, dan makanannya.',
  },
}
export type GameId = keyof typeof worlds
export const gameIds = Object.keys(worlds) as GameId[]
export const avatars = {
  '🐵': 'Monyet',
  '🐯': 'Harimau',
  '🐸': 'Katak',
  '🐰': 'Kelinci',
  '🐱': 'Kucing',
  '🦉': 'Burung hantu',
}
export type Avatar = keyof typeof avatars
export interface Profile {
  name: string
  avatar: Avatar
}
