import { test, expect, type Page } from '@playwright/test'
import { colors, floatObjects } from '../src/games/challenges'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function enter(page: Page) {
  await page.goto('/')
  await button(page, 'Mulai Main').click()
  await page.getByLabel('Nama panggilan').fill('Tari')
  await button(page, 'Ayo Jelajahi').click()
}
async function select(page: Page, world: string, game: string) {
  await page.getByText(world, { exact: true }).click()
  await button(page, game).click()
}

test('swatch memakai warna data tanpa gradient, termasuk setelah menjawab', async ({ page }) => {
  await enter(page)
  await select(page, 'English Island', 'Color Adventure')
  await button(page, 'Mahir').click()
  await button(page, 'Mulai').click()
  for (let round = 0; round < 5; round++) {
    const word = await page.locator('section [lang=en]').innerText()
    const answer = colors.find(([key]) => key === word)!
    const choices = page.getByRole('button', {
      name: new RegExp('^(' + colors.map((c) => c[1]).join('|') + ')$'),
    })
    await expect(choices).toHaveCount(5)
    const checkPaint = async () => {
      const painted = await choices.evaluateAll((elements) =>
        elements.map((element) => ({
          label: element.getAttribute('aria-label'),
          fill: getComputedStyle(element).backgroundColor,
          image: getComputedStyle(element).backgroundImage,
        })),
      )
      expect(new Set(painted.map((swatch) => swatch.fill)).size).toBe(5)
      for (const { label, fill, image } of painted) {
        const hex = colors.find((color) => color[1] === label)![2]
        expect(fill).toBe(
          'rgb(' +
            hex
              .slice(1)
              .match(/../g)!
              .map((part) => parseInt(part, 16))
              .join(', ') +
            ')',
        )
        expect(image).toBe('none')
      }
    }
    await checkPaint()
    await button(page, answer[1]).click()
    await expect(page.getByRole('status')).toContainText(word + ' berarti')
    await checkPaint()
    await button(page, round === 4 ? 'Selesai' : 'Lanjut').click()
  }
})

test('ilustrasi lokal muncul sebelum uji dan benda bergerak sesuai hasil', async ({ page }) => {
  await enter(page)
  await select(page, 'Laboratorium Pintar', 'Ilmuwan Cilik')
  await button(page, 'Mahir').click()
  await button(page, 'Mulai').click()
  for (let round = 0; round < 5; round++) {
    const tank = page.locator('[data-position]')
    const object = tank.getByRole('img')
    const label = await object.getAttribute('alt')
    const item = floatObjects.find((obj) => obj.label === label)!
    await expect(tank).toHaveAttribute('data-position', 'above')
    await expect(object).toHaveAttribute('src', '/art/science/' + item.id + '.webp')
    await expect
      .poll(() => object.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBeGreaterThan(0)
    const itemTop = () =>
      object.evaluate(
        (img) => img.getBoundingClientRect().top - img.parentElement!.getBoundingClientRect().top,
      )
    const before = await itemTop()
    // The simulation shows the actual outcome even when the child's first prediction is wrong.
    await button(page, item.floats ? 'Tenggelam' : 'Terapung').click()
    await button(page, 'Uji di air').click()
    await expect(tank).toHaveAttribute('data-position', item.floats ? 'surface' : 'bottom')
    await expect.poll(async () => (await itemTop()) - before).toBeGreaterThan(item.floats ? 38 : 76)
    await expect(page.getByRole('status')).toContainText(item.explanation)
    await button(page, item.floats ? 'Terapung' : 'Tenggelam').click()
    await button(page, 'Uji di air').click()
    await button(page, round === 4 ? 'Selesai' : 'Lanjut').click()
  }
})

test('narasi MP3 offline tanpa speech synthesis memakai volume dan ducking', async ({
  page,
  context,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'speechSynthesis', { value: undefined })
    const players: HTMLAudioElement[] = []
    Object.assign(window, { hotfixPlayers: players })
    const NativeAudio = window.Audio
    window.Audio = new Proxy(NativeAudio, {
      construct(target, args) {
        const player = Reflect.construct(target, args) as HTMLAudioElement
        players.push(player)
        return player
      },
    })
  })
  await enter(page)
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
  await context.setOffline(true)
  await select(page, 'Kampung Angka', 'Misi Kebun Apel')
  await button(page, 'Dengarkan petunjuk').click()
  const snapshot = () =>
    page.evaluate(() => {
      const players = Reflect.get(window, 'hotfixPlayers') as HTMLAudioElement[]
      const active = players.find(
        (p) =>
          !p.paused &&
          !p.ended &&
          p.currentTime > 0 &&
          p.src.endsWith('/voice/instruction-apple.mp3'),
      )
      return { voice: active?.volume, music: players.find((p) => p.loop && !p.paused)?.volume }
    })
  await expect
    .poll(snapshot)
    .toEqual({ voice: expect.closeTo(0.72), music: expect.closeTo(0.0616) })
  await expect.poll(snapshot).toEqual({ voice: undefined, music: expect.closeTo(0.28) })
  await button(page, 'Tutup').click()
  await button(page, 'Matikan suara').click()
  await select(page, 'Kampung Angka', 'Misi Kebun Apel')
  await button(page, 'Dengarkan petunjuk').click()
  await expect(
    page.getByText('Audio belum bisa diputar. Petunjuk bisa dibaca di atas.'),
  ).toBeVisible()
  expect(
    await page.evaluate(() =>
      (Reflect.get(window, 'hotfixPlayers') as HTMLAudioElement[]).some(
        (audio) => !audio.paused && !audio.ended,
      ),
    ),
  ).toBe(false)
})

test('mode grafis tersimpan dan mode fokus menjaga ronde saat fullscreen tidak didukung', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(document, 'fullscreenEnabled', { value: false }),
  )
  await page.goto('/')
  await expect(page.locator('main')).toHaveAttribute('data-graphics', 'balanced')
  await button(page, 'Pengaturan').click()
  const graphics = page.getByLabel('Mode grafis')
  await expect(graphics).toHaveValue('balanced')
  await graphics.selectOption('high')
  await expect(page.locator('main')).toHaveAttribute('data-graphics', 'high')
  await graphics.selectOption('lite')
  await button(page, 'Tutup').click()
  await enter(page)
  await expect(page.locator('main')).toHaveAttribute('data-graphics', 'lite')
  await button(page, 'Layar penuh').click()
  await expect(button(page, 'Keluar mode fokus')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-focus-mode', 'true')
  await select(page, 'Kampung Angka', 'Misi Kebun Apel')
  await button(page, 'Mulai').click()
  const apples = page.getByAltText('Apel', { exact: true })
  await apples.first().waitFor()
  const count = await apples.count()
  const track = page.getByLabel('Soal 1 dari 4')
  await expect(track).toBeVisible()
  const visuals = await page.locator('main').evaluate((node) => ({
    backdrop: getComputedStyle(node, '::before').backdropFilter,
    bg: getComputedStyle(node).backgroundImage,
  }))
  expect(visuals).toEqual({ backdrop: 'none', bg: 'none' })
  await page.keyboard.press('Escape')
  await expect(button(page, 'Layar penuh')).toBeVisible()
  await expect(apples).toHaveCount(count)
  await button(page, String(count)).click()
  await button(page, 'Lanjut').click()
  await expect(page.getByLabel('Soal 2 dari 4')).toBeVisible()
})

test('fullscreen native mengikuti perubahan browser, tombol dan Escape', async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'Native fullscreen diuji pada Chromium desktop')
  await page.goto('/')
  expect(await page.evaluate(() => document.fullscreenEnabled)).toBe(true)
  await button(page, 'Layar penuh').click()
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.tagName)).toBe('HTML')
  await expect(button(page, 'Keluar layar penuh')).toBeVisible()
  await page.evaluate(() => document.exitFullscreen())
  await expect(button(page, 'Layar penuh')).toBeVisible()
  await button(page, 'Layar penuh').click()
  await button(page, 'Keluar layar penuh').click()
  await expect(button(page, 'Layar penuh')).toBeVisible()
  await button(page, 'Layar penuh').click()
  await expect(button(page, 'Keluar layar penuh')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Layar penuh')).toBeVisible()
})
