import { expect, test } from '@playwright/test'
import { CARDS } from '../src/gift/catalog'

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
})

test('every card is a choice with its name, and one is chosen', async ({ page }) => {
  await page.goto('/')
  for (const card of CARDS) await expect(page.getByRole('radio', { name: card.name, exact: true })).toBeVisible()
  await expect(page.getByRole('radio', { name: CARDS[0]!.name, exact: true })).toBeChecked()
  await expect(page.getByRole('radio')).toHaveCount(CARDS.length)
})

test('choosing a card changes the large card and survives a reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Love', exact: true }).check({ force: true })
  await expect(page.getByRole('img', { name: 'Your card: Love' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Love', exact: true })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Your card: Love' })).toBeVisible()
})

test('something moves on every card', async ({ page }) => {
  await page.goto('/')
  for (const card of CARDS) {
    await page.getByRole('radio', { name: card.name, exact: true }).check({ force: true })
    expect(await page.locator('.card-life').evaluate((el) => el.getAnimations({ subtree: true }).length), card.name).toBeGreaterThan(0)
  }
})

test('the keyboard picks a card', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('radio', { name: 'Pines', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Wreath', exact: true })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Your card: Wreath' })).toBeVisible()
})

test('the phone shows the whole grid without scrolling down', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only')
  await page.goto('/')
  const last = await page.getByText('Blank', { exact: true }).boundingBox()
  expect(last!.y + last!.height).toBeLessThanOrEqual(page.viewportSize()!.height)
})

for (const width of [320, 390, 1280]) {
  test(`nothing scrolls sideways at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
