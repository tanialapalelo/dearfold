import { expect, test, type Page } from '@playwright/test'
import { encodeGift } from '../src/gift/link'
import { sampleGift } from '../src/gift/sample'
import type { Gift } from '../src/gift/types'

const open = (page: Page, change: Partial<Gift> = {}) => page.goto(`/open#${encodeGift({ ...sampleGift, ...change })}`)
const parcel = (page: Page) => page.getByTestId('parcel')
const letter = (page: Page) => page.getByRole('region', { name: 'Your letter' })

// A blocked file, a crash or a request to another site fails every test.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
    if (request.url().includes('#') || request.url().includes(encodeGift(sampleGift).slice(2, 30))) throw new Error('the letter was sent')
  })
})

test('once the letter is read, it says that visits are counted and the letter is not seen', async ({ page }) => {
  await open(page)
  await expect(page.getByText(/We count visits/)).toHaveCount(0)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await page.getByRole('button', { name: 'Show it all' }).click({ timeout: 20_000 })
  await expect(page.getByText('We count visits, without cookies, and never see the letter.')).toBeVisible()
})

test('untie, tear and read', async ({ page }) => {
  await open(page)
  await expect(page.getByRole('heading', { name: 'You have a letter' })).toBeVisible()
  await expect(page.getByText('for you')).toBeVisible()
  // The tag lies on the paper, not behind it.
  expect(await page.getByText('for you').evaluate((el) => {
    const { x, y, width, height } = el.getBoundingClientRect()
    return Number(getComputedStyle(el.closest('.paper-touch')!).zIndex) > Number(getComputedStyle(document.querySelector('.air')!).zIndex)
      && el.closest('.tag')!.contains(document.elementFromPoint(x + width / 2, y + height / 2))
  })).toBe(true)
  await expect(page.getByRole('status')).toHaveText('Touch the ribbon to untie it')

  await parcel(page).click({ position: { x: 100, y: 100 } })
  await expect(page.getByRole('status')).toContainText('Tear the paper')

  await page.waitForTimeout(900)
  const box = (await parcel(page).boundingBox())!
  // From the left, then from the right: a strip folds over what lies ahead of it.
  let strokes = 0
  for (; strokes < 14 && (await parcel(page).isVisible()); strokes++) {
    const y = box.y + (box.height * (Math.floor(strokes / 2) + 0.5)) / 7
    const [from, to] = strokes % 2 ? [box.width - 6, 6] : [6, box.width - 6]
    await page.mouse.move(box.x + from, y)
    await page.mouse.down()
    await page.mouse.move(box.x + to, y, { steps: 14 })
    await page.mouse.up()
    await page.waitForTimeout(120)
  }
  test.info().annotations.push({ type: 'strokes', description: String(strokes) })
  await expect(letter(page)).toContainText('burned the cookies', { timeout: 8000 })
  await page.getByRole('button', { name: 'Show it all' }).click()
  await expect(letter(page).getByAltText('Cookie')).toBeVisible()
  await expect(letter(page).locator('.decorations')).toHaveCSS('opacity', '1')
  await expect(page.getByRole('link', { name: 'Write one back' })).toBeVisible()

  await page.getByRole('button', { name: 'Read it again' }).click()
  await expect(page.getByRole('status')).toHaveText('Touch the ribbon to untie it')
})

test('the open card is one sheet of paper with a straight fold', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await page.getByRole('button', { name: 'Show it all' }).click({ timeout: 20_000 })
  const halves = () => page.evaluate(() => {
    const left = document.querySelector('.cover-back')!
    const right = document.querySelector('.page')!
    const [l, r] = [left.getBoundingClientRect(), right.getBoundingClientRect()]
    const [ls, rs] = [getComputedStyle(left), getComputedStyle(right)]
    return {
      gap: Math.abs(l.right - r.left) < 0.5,
      level: Math.abs(l.top - r.top) < 0.5 && Math.abs(l.bottom - r.bottom) < 0.5,
      corners: [ls.borderTopRightRadius, ls.borderBottomRightRadius, rs.borderTopLeftRadius, rs.borderBottomLeftRadius],
      outside: ls.borderTopLeftRadius === rs.borderTopRightRadius,
    }
  })
  await expect.poll(halves).toEqual({ gap: true, level: true, corners: ['0px', '0px', '0px', '0px'], outside: true })
})

test('taps alone open it too', async ({ page }) => {
  await open(page, { ribbon: 'none' })
  const box = (await parcel(page).boundingBox())!
  let taps = 0
  for (; taps < 30 && (await parcel(page).isVisible()); taps++) {
    // Up and down the paper in an uneven way, as a thumb would.
    await page.mouse.click(box.x + box.width * (0.2 + 0.6 * ((taps * 0.37) % 1)), box.y + box.height * (0.12 + 0.76 * ((taps * 0.23) % 1)))
    await page.waitForTimeout(200)
  }
  await expect(letter(page)).toContainText('burned the cookies', { timeout: 8000 })
  test.info().annotations.push({ type: 'taps', description: String(taps) })
  expect(taps).toBeLessThan(26)
})

test('only the page and the event are counted, never the letter', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const sent: { payload: Record<string, unknown> }[] = []
  page.on('request', (request) => { if (request.method() !== 'GET') sent.push(request.postDataJSON()) })
  await open(page)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await expect(page.getByRole('button', { name: 'Read it again' })).toBeVisible({ timeout: 15_000 })
  const always = {
    website: 'test-site', hostname: 'localhost', language: expect.any(String), screen: expect.stringMatching(/^\d+x\d+$/),
    title: '', url: '/open', referrer: '',
  }
  // Exact, so that a new field has to be added here on purpose.
  expect(sent).toEqual([{ type: 'event', payload: always }, { type: 'event', payload: { ...always, name: 'unwrapped' } }])
})

test('unwrap it for me works with the keyboard', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Unwrap it for me' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Read it again' })).toBeVisible({ timeout: 25_000 })
  await expect(letter(page)).toContainText('burned the cookies')
})

test('a gift without a ribbon can be torn at once', async ({ page }) => {
  await open(page, { ribbon: 'none', to: '', from: '' })
  await expect(page.getByRole('status')).toContainText('Tear the paper')
})

test('a broken link says what to do', async ({ page }) => {
  await page.goto(`/open#${encodeGift(sampleGift).slice(0, 80)}`)
  await expect(page.getByRole('heading', { name: 'This letter didn’t arrive whole' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Write a letter' })).toBeVisible()
})

test('a letter is only ever text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, { letter: '<img src=x onerror=alert(1)> https://example.com', texts: [{ text: '<b>hi</b>', x: 100, y: 300, size: 20, turn: 0 }] })
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await expect(letter(page)).toContainText('<img src=x onerror=alert(1)> https://example.com', { timeout: 15_000 })
  await expect(letter(page)).toContainText('<b>hi</b>')
  expect(await letter(page).locator('a, b').count()).toBe(0)
})

test('nothing scrolls sideways', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await open(page, { letter: 'W'.repeat(1000), to: 'W'.repeat(30), from: 'W'.repeat(30) })
  const sideways = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  expect(await sideways()).toBeLessThanOrEqual(0)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await expect(page.getByRole('button', { name: 'Read it again' })).toBeVisible({ timeout: 15_000 })
  expect(await sideways()).toBeLessThanOrEqual(0)
})

test('mute is remembered', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'Sound on' }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: 'Sound off' })).toBeVisible()
})

test('a made-up ID draws the default, also when it is the name of something in JavaScript', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const id of ['valueOf', 'hasOwnProperty', 'constructor', 'velvet']) {
    await open(page, { card: id, font: id, ink: id, paper: id, ribbon: id, ribbonColor: id, tape: id })
    await page.reload()
    await expect(page.getByRole('heading', { name: 'You have a letter' })).toBeVisible()
    await page.getByRole('button', { name: 'Unwrap it for me' }).click()
    await expect(page.getByRole('button', { name: 'Read it again' })).toBeVisible({ timeout: 15_000 })
  }
})

test('when a letter cannot be drawn, the page says so instead of going blank', async ({ page }) => {
  page.removeAllListeners('console')
  page.removeAllListeners('pageerror')
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => { throw new Error('no canvas') } })
  await open(page)
  await expect(page.getByRole('heading', { name: 'This letter didn’t open' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible()
})

test('the letter can be read on a phone on its side', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 740, height: 300 })
  await open(page)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  const again = page.getByRole('button', { name: 'Read it again' })
  await expect(again).toBeVisible({ timeout: 15_000 })
  await expect.poll(async () => (await letter(page).boundingBox())!.width).toBeGreaterThanOrEqual(250)
  await again.click()
  await expect(page.getByRole('button', { name: 'Unwrap it for me' })).toBeInViewport()
})

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`the keyboard stays with the letter, motion ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await open(page)
    await page.getByRole('button', { name: 'Unwrap it for me' }).press('Enter')
    await expect(letter(page)).toBeFocused({ timeout: 20_000 })
    if (reducedMotion !== 'reduce') await page.getByRole('button', { name: 'Show it all' }).press('Enter')
    await page.getByRole('button', { name: 'Read it again' }).press('Enter')
    await expect(page.getByRole('button', { name: 'Unwrap it for me' })).toBeFocused()
  })
}
