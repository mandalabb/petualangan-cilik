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
export type Region = keyof typeof worlds
export const regions = Object.keys(worlds) as Region[]
export const extraGames = {
  train: {
    region: 'apple',
    game: 'Kereta Angka',
    icon: '🍎',
    intro: 'Isi gerbong kosong dengan angka yang tepat.',
    goal: 'Urutan bilangan',
  },
  shop: {
    region: 'apple',
    game: 'Misi Belanja',
    icon: '🍎',
    intro: 'Ketuk koin sampai jumlahnya pas.',
    goal: 'Penjumlahan uang',
  },
  maze: {
    region: 'memory',
    game: 'Labirin Kelinci',
    icon: '🐰',
    intro: 'Gerakkan kelinci menuju wortel.',
    goal: 'Arah dan perencanaan',
  },
  pattern: {
    region: 'memory',
    game: 'Pola Rahasia',
    icon: '💎',
    intro: 'Lanjutkan pola dengan bentuk yang sesuai.',
    goal: 'Pola berulang',
  },
  builder: {
    region: 'english',
    game: 'Word Builder',
    icon: '🌴',
    intro: 'Ketuk huruf untuk menyusun kata Inggris.',
    goal: 'Ejaan bahasa Inggris',
  },
  colors: {
    region: 'english',
    game: 'Color Adventure',
    icon: '🌴',
    intro: 'Cari warna yang disebut dalam bahasa Inggris.',
    goal: 'Kosakata warna',
  },
  body: {
    region: 'planet',
    game: 'Tubuhku',
    icon: '🪐',
    intro: 'Pasangkan indra dengan kegunaannya.',
    goal: 'Bagian tubuh dan pancaindra',
  },
  float: {
    region: 'planet',
    game: 'Ilmuwan Cilik',
    icon: '🪐',
    intro: 'Tebak hasilnya dan coba masukkan benda ke air.',
    goal: 'Terapung dan tenggelam',
  },
  recycle: {
    region: 'safari',
    game: 'Pahlawan Lingkungan',
    icon: '🍃',
    intro: 'Pilah benda sesuai wadahnya.',
    goal: 'Pemilahan sampah',
  },
  habitat: {
    region: 'safari',
    game: 'Rumah Satwa',
    icon: '🐢',
    intro: 'Antar satwa ke habitatnya.',
    goal: 'Habitat satwa',
  },
} as const
export type ExtraGameId = keyof typeof extraGames
export const catalog = {
  apple: { ...worlds.apple, region: 'apple', goal: 'Berhitung' },
  memory: { ...worlds.memory, region: 'memory', goal: 'Ingatan visual' },
  english: { ...worlds.english, region: 'english', goal: 'Kosakata benda' },
  planet: { ...worlds.planet, region: 'planet', goal: 'Tata Surya' },
  safari: { ...worlds.safari, region: 'safari', goal: 'Satwa Nusantara' },
  ...extraGames,
} as const
export type GameId = keyof typeof catalog
export const gameIds = Object.keys(catalog) as GameId[]
export const difficulties = ['Pemula', 'Menengah', 'Mahir']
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
