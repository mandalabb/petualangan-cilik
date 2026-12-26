import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { narrationTranscript } from './narration'

test('setiap petunjuk dan umpan balik punya MP3 lokal yang dibundel', () => {
  expect(narrationTranscript).toHaveLength(21)
  for (const { clip, text } of narrationTranscript) {
    expect(text.trim()).not.toBe('')
    const data = readFileSync(new URL('../../public/voice/' + clip + '.mp3', import.meta.url))
    expect(data.toString('ascii', 0, 3)).toBe('ID3')
    expect(data.length).toBeGreaterThan(3000)
  }
})
