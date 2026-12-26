import { test, expect, type Page } from '@playwright/test'
import { colors, englishSpelling, floatObjects, subjects } from '../src/games/challenges'

const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = (p: Page, name: string) => button(p, name).click()
const board = (p: Page) => p.locator('main section')
async function enter(p: Page) {
  await p.goto('/')
  await click(p, 'Mulai Main')
  await p.getByLabel('Nama panggilan').fill('Tari')
  await click(p, 'Ayo Jelajahi')
}
async function play(p: Page, world: string, game: string) {
  await p.getByText(world, { exact: true }).click()
  await click(p, game)
  await click(p, 'Mulai')
  await expect(board(p).getByRole('heading', { name: game, exact: true })).toBeVisible()
  await expect(board(p).getByRole('heading', { level: 3 }).first()).toBeVisible({ timeout: 15000 })
}
async function advance(p: Page, i: number, count = 3) {
  if (i < count - 1) await click(p, 'Lanjut')
  else {
    await click(p, 'Selesai')
    await expect(p.getByText('+1 bintang')).toBeVisible()
    await click(p, 'Kembali ke peta')
  }
}

test('kereta, belanja, labirin dan pola memberi hasil sesi', async ({ page: p }) => {
  await enter(p)
  await play(p, 'Kampung Angka', 'Kereta Angka')
  for (let i = 0; i < 3; i++) {
    const terms = await p.getByLabel('Urutan gerbong').locator('b').allTextContents()
    const a = Number(terms[0]),
      z = Number(terms[4])
    await click(p, String(a + ((z - a) * terms.indexOf('?')) / 4))
    await advance(p, i)
  }
  await play(p, 'Kampung Angka', 'Misi Belanja')
  for (let i = 0; i < 3; i++) {
    const price = Number(
      (await board(p).getByRole('heading', { level: 3 }).innerText()).match(/Harga (\d+)/)?.[1],
    )
    for (let coin = 0; coin < price; coin++) await click(p, '+1 koin')
    await click(p, 'Bayar')
    await advance(p, i)
  }
  await play(p, 'Gua Misteri', 'Labirin Kelinci')
  await expect(p.getByLabel('Labirin').locator('span').first()).toBeVisible()
  const path = await p
    .getByLabel('Labirin')
    .locator('span')
    .evaluateAll((cells) => cells.map((el) => el.getAttribute('data-path') === 'true'))
  const size = Math.sqrt(path.length)
  const queue = [{ i: 0, steps: [] as string[] }]
  const seen = new Set([0])
  for (const { i, steps } of queue) {
    if (i === path.length - 1) {
      for (const direction of steps) await click(p, direction)
      break
    }
    for (const [next, key] of [
      [i - size, 'Atas'],
      [i + size, 'Bawah'],
      [i % size ? i - 1 : -1, 'Kiri'],
      [i % size < size - 1 ? i + 1 : -1, 'Kanan'],
    ] as const) {
      if (path[next] && !seen.has(next)) {
        seen.add(next)
        queue.push({ i: next, steps: [...steps, key] })
      }
    }
  }
  await expect(p.getByText('Wortel ditemukan!')).toBeVisible()
  await advance(p, 2)
  await play(p, 'Gua Misteri', 'Pola Rahasia')
  for (let i = 0; i < 3; i++) {
    await expect(p.getByLabel('Urutan pola')).toBeVisible()
    const sequence = await p
      .getByLabel('Urutan pola')
      .locator('img')
      .evaluateAll((images) => images.map((img) => img.getAttribute('alt')!))
    await click(p, sequence[sequence.length % 2])
    await advance(p, i)
  }
  await expect(p.getByLabel('Total bintang')).toHaveText('4')
})

test('ejaan, warna, pancaindra, simulasi, pilah dan habitat', async ({ page: p }) => {
  test.setTimeout(100000)
  await enter(p)
  await play(p, 'English Island', 'Word Builder')
  for (let i = 0; i < 3; i++) {
    const heading = await board(p).getByRole('heading', { level: 3 }).innerText()
    const word = englishSpelling.find((item) => heading.trim() === item[1])![2]
    for (const letter of word)
      await board(p)
        .getByRole('button', { name: letter.toUpperCase(), exact: true })
        .filter({ visible: true })
        .and(p.locator(':enabled'))
        .first()
        .click()
    await click(p, 'Periksa kata')
    await advance(p, i)
  }
  await play(p, 'English Island', 'Color Adventure')
  for (let i = 0; i < 3; i++) {
    const word = await board(p).locator('[lang=en]').innerText()
    if (i === 0) await click(p, 'Dengarkan warna')
    await click(p, colors.find((row) => row[0] === word)![1])
    await advance(p, i)
  }
  for (const [world, game, kind] of [
    ['Laboratorium Pintar', 'Tubuhku', 'body'],
    ['Hutan Nusantara', 'Pahlawan Lingkungan', 'recycle'],
    ['Hutan Nusantara', 'Rumah Satwa', 'habitat'],
  ] as const) {
    await play(p, world, game)
    for (let i = 0; i < 3; i++) {
      const heading = await board(p).getByRole('heading', { level: 3 }).innerText()
      await click(p, subjects[kind].find((row) => heading.trim() === row[1])![2])
      await click(p, 'Pasangkan')
      await advance(p, i)
    }
  }
  await play(p, 'Laboratorium Pintar', 'Ilmuwan Cilik')
  for (let i = 0; i < 3; i++) {
    const heading = (await board(p).getByRole('heading', { level: 3 }).innerText()).toLowerCase()
    const item = floatObjects.find((row) => heading.includes(row.label.toLowerCase()))!
    await click(p, item.floats ? 'Terapung' : 'Tenggelam')
    await click(p, 'Uji di air')
    await advance(p, i)
  }
  await expect(p.getByLabel('Total bintang')).toHaveText('6')
})

test('markas, klaim, peliharaan, PIN dan koleksi bertahan offline', async ({
  page: p,
  context,
}) => {
  await enter(p)
  await p.getByRole('button', { name: /Markas Petualang/ }).click()
  await click(p, 'Misi')
  const mission = p.getByRole('listitem').filter({ hasText: 'Temukan tiga bentuk daun' })
  for (let i = 0; i < 3; i++) await mission.getByRole('button', { name: 'Catat satu daun' }).click()
  await mission.getByRole('button', { name: 'Tukar hadiah' }).click()
  await expect(mission.getByRole('button', { name: 'Sudah ditukar' })).toBeDisabled()
  await click(p, 'Tutup')
  await click(p, 'Peliharaan')
  await click(p, 'Kelinci')
  await p.getByLabel('Nama peliharaan').fill('Lumi')
  await click(p, 'Adopsi')
  await click(p, 'Ajak bermain')
  await click(p, 'Beri kudapan')
  await click(p, 'Toko')
  const ribbon = p.getByRole('listitem').filter({ hasText: 'Pita sahabat' })
  await ribbon.getByRole('button', { name: '7 koin' }).click()
  await click(p, 'Inventaris')
  await click(p, 'Pasang')
  await click(p, 'Peta')
  await click(p, 'Orang Tua')
  await p.getByLabel('PIN lokal opsional').fill('1234')
  await click(p, 'Atur PIN')
  await click(p, 'Tutup')
  await click(p, 'Orang Tua')
  await p.getByLabel('PIN orang tua').fill('1234')
  await click(p, 'Buka')
  await expect(button(p, 'Cadangkan')).toBeVisible()
  await click(p, 'Tutup')
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect.poll(() => p.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await p.reload()
  await click(p, 'Lanjut Main')
  await p.getByRole('button', { name: /Markas Petualang/ }).click()
  await click(p, 'Peliharaan')
  await expect(p.getByRole('heading', { name: 'Lumi' })).toBeVisible()
  await expect(p.getByText('1 kali bermain · 1 kudapan')).toBeVisible()
})

test('musik lokasi, mute dan volume suara tersimpan', async ({ page: p }) => {
  await p.addInitScript(() => {
    const NativeAudio = window.Audio
    const players: HTMLAudioElement[] = []
    Object.assign(window, { debugPlayers: players })
    window.Audio = new Proxy(NativeAudio, {
      construct(target, args) {
        const audio = Reflect.construct(target, args) as HTMLAudioElement
        players.push(audio)
        return audio
      },
    })
  })
  await p.goto('/')
  await expect.poll(() => p.evaluate(() => Reflect.get(window, 'debugPlayers').length)).toBe(0)
  await click(p, 'Mulai Main')
  await p.getByLabel('Nama panggilan').fill('Tari')
  await click(p, 'Ayo Jelajahi')
  const playing = (name: string) =>
    p.evaluate((track) => {
      const list = Reflect.get(window, 'debugPlayers') as HTMLAudioElement[]
      return list.some(
        (a) => a.src.endsWith('/' + track + '.mp3') && a.loop && !a.paused && a.currentTime > 0,
      )
    }, name)
  await expect.poll(() => playing('rimba')).toBe(true)
  await play(p, 'Kampung Angka', 'Kereta Angka')
  await expect.poll(() => playing('apple')).toBe(true)
  await expect.poll(() => playing('rimba')).toBe(false)
  await click(p, 'Matikan suara')
  await expect.poll(() => playing('apple')).toBe(false)
  await click(p, 'Peta')
  await click(p, 'Kembali ke peta')
  await click(p, 'Pengaturan')
  const slider = p.getByRole('slider', { name: 'Narasi' })
  await slider.press('Home')
  for (let i = 0; i < 8; i++) await slider.press('ArrowRight')
  await click(p, 'Tutup')
  await p.reload()
  await click(p, 'Pengaturan')
  await expect(slider).toHaveValue('0.4')
  await expect(p.getByRole('switch', { name: 'Suara', exact: true })).toHaveAttribute(
    'aria-checked',
    'false',
  )
})
