import { test, expect, type Page } from '@playwright/test'
import { sky, words, animals } from '../src/games/bank'

function button(p: Page, name: string) {
  return p.getByRole('button', { name, exact: true })
}
function click(p: Page, name: string) {
  return button(p, name).click()
}
async function profile(p: Page) {
  await p.goto('/')
  await click(p, 'Mulai Main')
  await p.getByRole('textbox').fill('   ')
  await expect(button(p, 'Ayo Jelajahi')).toBeDisabled()
  await p.getByRole('textbox').fill('Rani')
  await click(p, 'Harimau')
  await click(p, 'Ayo Jelajahi')
  await expect(p.getByRole('navigation').getByRole('button')).toHaveCount(5)
}
async function start(p: Page, world: string, level?: string) {
  await p.getByText(world, { exact: true }).click()
  if (level) await click(p, level)
  await click(p, 'Mulai')
  await expect(button(p, 'Jeda')).toBeVisible()
  await expect(p.locator('main section h3').first()).toBeVisible({ timeout: 15000 })
}
async function result(p: Page, n: number) {
  await click(p, 'Selesai')
  await expect(p.getByText('+1 bintang')).toBeVisible()
  await click(p, 'Kembali ke peta')
  await expect(p.getByLabel('Total bintang')).toHaveText(String(n))
}
async function apples(p: Page) {
  for (let i = 0; i < 4; i++) {
    const count = await p.getByAltText('Apel', { exact: true }).count()
    if (i === 0) {
      const other = p
        .locator('section button')
        .filter({ hasNotText: new RegExp('^' + count + '$') })
        .first()
      await other.click()
      await expect(p.getByRole('status')).toContainText(/nomor|dicoret/)
    }
    await click(p, String(count))
    if (i < 3) await click(p, 'Lanjut')
  }
}
test('profil, bantuan, progres, pemulihan dan permainan offline', async ({ page: p, context }) => {
  await profile(p)
  await start(p, 'Kampung Angka', 'Pengurangan')
  await click(p, 'Jeda')
  await click(p, 'Lanjut bermain')
  await apples(p)
  await result(p, 1)
  await click(p, 'Orang Tua')
  const download = p.waitForEvent('download')
  await click(p, 'Cadangkan')
  const path = await (await download).path()
  await click(p, 'Tutup')
  await click(p, 'Ubah profil')
  await p.getByRole('textbox').fill('Budi')
  await click(p, 'Simpan')
  await click(p, 'Orang Tua')
  const input = p.locator('input[type=file]')
  await input.setInputFiles({
    name: 'rusak.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":99}'),
  })
  await expect(p.getByRole('alert')).toContainText('tidak valid')
  await expect(p.getByText('Budi · 1 bintang')).toBeVisible()
  await input.setInputFiles(path)
  await click(p, 'Batal')
  await expect(p.getByText('Budi · 1 bintang')).toBeVisible()
  await input.setInputFiles(path)
  await click(p, 'Ya, pulihkan')
  await expect(p.getByRole('navigation')).toBeVisible()
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect.poll(() => p.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await p.reload()
  await click(p, 'Lanjut Main')
  await expect(p.getByLabel('Total bintang')).toHaveText('1')
  await click(p, 'Orang Tua')
  await expect(p.getByText('Rani · 1 bintang')).toBeVisible()
  await click(p, 'Tutup')
  await start(p, 'Kampung Angka', 'Penjumlahan')
  await expect
    .poll(() =>
      p
        .locator('section img')
        .first()
        .evaluate((el) => (el as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0)
  await apples(p)
  await result(p, 2)
  await p.reload()
  await click(p, 'Lanjut Main')
  await expect(p.getByLabel('Total bintang')).toHaveText('2')
})

test('kartu cocok, jeda, dan permainan ulang', async ({ page: p }) => {
  await profile(p)
  await start(p, 'Gua Misteri', '4 kartu')
  const cards = p.locator('section button[aria-pressed]')
  await cards.first().click()
  const first = await cards.first().locator('img').getAttribute('src')
  await click(p, 'Jeda')
  await click(p, 'Lanjut bermain')
  await expect(cards.first()).toHaveAttribute('aria-pressed', 'true')
  for (let i = 1; i < 4; i++) {
    await cards.nth(i).click()
    if ((await cards.nth(i).locator('img').getAttribute('src')) === first) break
    await expect(cards.first()).toBeEnabled()
    await cards.first().click()
  }
  for (let i = 0; i < 4; i++) if (await cards.nth(i).isEnabled()) await cards.nth(i).click()
  await click(p, 'Selesai')
  await click(p, 'Main lagi')
  await expect(p.getByText('0 dari 2 pasang')).toBeVisible()
  await click(p, 'Peta')
  await click(p, 'Kembali ke peta')
  await expect(p.getByLabel('Total bintang')).toHaveText('1')
  await start(p, 'Gua Misteri', '12 kartu')
  await expect(cards).toHaveCount(12)
})
test('pilihan suara, kosakata, astronomi, fakta dan safari', async ({ page: p }) => {
  await profile(p)
  await click(p, 'Matikan suara')
  await click(p, 'Pengaturan')
  await p.getByRole('switch', { name: 'Kurangi gerak' }).click()
  await p.getByLabel('Jeda otomatis').selectOption('5')
  await click(p, 'Tutup')
  await p.reload()
  await expect(button(p, 'Aktifkan suara')).toBeVisible()
  await expect(p.locator('main')).toHaveAttribute('data-reduced', 'true')
  await click(p, 'Lanjut Main')
  await start(p, 'English Island')
  for (let i = 0; i < 4; i++) {
    const word = await p.locator('[lang=en]').innerText()
    const entry = words.find((x) => x[0] === word)!
    await click(p, entry[2])
    await expect(p.getByRole('status')).toContainText(entry[2])
    if (i < 3) await click(p, 'Lanjut')
  }
  await result(p, 1)
  await start(p, 'Laboratorium Pintar')
  for (let i = 0; i < sky.length; i++) {
    const clue = await p.locator('h3').innerText()
    const entry = sky.find((x) => x[2] === clue)!
    await click(p, entry[0])
    await expect(p.getByRole('status')).toContainText(entry[3])
    if (i < sky.length - 1) await click(p, 'Lanjut')
  }
  await result(p, 2)
  await start(p, 'Hutan Nusantara')
  for (let i = 0; i < 3; i++) {
    for (const a of animals) {
      await p.locator('section button[aria-label="' + a.name + '"]').click()
      await p.getByText([a.name, a.habitat, a.food][i], { exact: true }).click()
      await expect(p.getByText(a.facts[i])).toBeVisible()
    }
    if (i < 2) await click(p, 'Lanjut')
  }
  await result(p, 3)
})

test('jeda otomatis hanya menghitung bermain aktif', async ({ page: p }) => {
  await p.clock.install()
  await profile(p)
  await click(p, 'Pengaturan')
  await p.getByLabel('Jeda otomatis').selectOption('5')
  await click(p, 'Tutup')
  await start(p, 'Kampung Angka')
  await p.clock.fastForward(120000)
  await click(p, 'Jeda')
  await p.clock.fastForward(300000)
  await click(p, 'Lanjut bermain')
  await expect(button(p, 'Jeda')).toBeVisible()
  await p.clock.fastForward(181000)
  await expect(p.getByText('Waktunya istirahat!')).toBeVisible()
  await click(p, 'Lanjut bermain')
  await p.clock.fastForward(3000)
  await expect(button(p, 'Jeda')).toBeVisible()
})

test('audio Inggris lokal bisa diputar ulang tanpa internet', async ({ page: p, context }) => {
  await profile(p)
  await p.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect.poll(() => p.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await start(p, 'English Island')
  const word = await p.locator('[lang=en]').innerText()
  await expect(p.locator('audio')).toHaveAttribute('src', '/words/' + word + '.mp3')
  await expect
    .poll(() => p.locator('audio').evaluate((el) => (el as HTMLAudioElement).currentTime))
    .toBeGreaterThan(0)
  await p
    .locator('audio')
    .evaluate((el) =>
      el.addEventListener('playing', () => el.setAttribute('data-played', 'yes'), { once: true }),
    )
  await click(p, 'Dengarkan lagi')
  await expect(p.locator('audio')).toHaveAttribute('data-played', 'yes')
  await click(p, 'Matikan suara')
  await expect(p.locator('audio')).toHaveCount(0)
  await expect(p.locator('[lang=en]')).toHaveText(word)
})

test('masih dapat bermain dan mencadangkan saat IndexedDB diblokir', async ({ page: p }) => {
  await p.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  await profile(p)
  await expect(p.getByText(/Penyimpanan tidak tersedia/)).toBeVisible()
  await start(p, 'Kampung Angka')
  for (let i = 0; i < 4; i++) {
    await click(p, String(await p.getByAltText('Apel', { exact: true }).count()))
    if (i < 3) await click(p, 'Lanjut')
  }
  await result(p, 1)
  await click(p, 'Orang Tua')
  const download = p.waitForEvent('download')
  await click(p, 'Cadangkan')
  expect(await (await download).failure()).toBeNull()
  await p.reload()
  await expect(button(p, 'Mulai Main')).toBeEnabled()
})

test('memulihkan cadangan lama saat belum ada profil', async ({ page: p }) => {
  await p.goto('/')
  await click(p, 'Orang Tua')
  const old = {
    version: 1,
    profile: { name: 'Bima', avatar: '🐵' },
    completions: { planet: 4, apple: 2 },
  }
  await p.locator('input[type=file]').setInputFiles({
    name: 'lama.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(old)),
  })
  await click(p, 'Ya, pulihkan')
  await expect(p.getByLabel('Total bintang')).toHaveText('6')
  await p.reload()
  await click(p, 'Lanjut Main')
  await click(p, 'Orang Tua')
  await expect(p.getByText('Bima · 6 bintang')).toBeVisible()
})
