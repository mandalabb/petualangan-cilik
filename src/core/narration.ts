import { catalog, gameIds } from './worlds'

export const encouragement = [
  { clip: 'encourage-1', text: 'Kamu tekun mencoba!' },
  { clip: 'encourage-2', text: 'Langkah kecil, hasil hebat!' },
  { clip: 'encourage-3', text: 'Ayo ceritakan hal baru yang kamu temukan.' },
] as const

export const feedbackClips = {
  correct: 'Tepat sekali!',
  retry: 'Coba lagi, ya. Lihat petunjuknya.',
  mission: 'Misi selesai! Hadiahmu sudah masuk.',
} as const

export const narrationTranscript = [
  ...gameIds.map((id) => ({ clip: 'instruction-' + id, text: catalog[id].intro })),
  ...encouragement,
  ...Object.entries(feedbackClips).map(([clip, text]) => ({ clip, text })),
]
