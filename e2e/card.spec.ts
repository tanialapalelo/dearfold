import { expect, test, type Page } from '@playwright/test'
import { CARD_KINDS, CARDS } from '../src/gift/catalog'

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
})

const choose = async (page: Page, name: string) => {
  const kind = CARDS.find((c) => c.name === name)!.kind
  await page.getByRole('button', { name: CARD_KINDS.find((k) => k.id === kind)!.name, exact: true }).click()
  await page.getByRole('radio', { name, exact: true }).check({ force: true })
}

test('a new letter starts with a New Year card', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'New Year', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('radio', { name: 'Fireworks', exact: true })).toBeChecked()
})

test('every card is a choice with its name, in the kind it belongs to', async ({ page }) => {
  await page.goto('/')
  for (const kind of CARD_KINDS) {
    await page.getByRole('button', { name: kind.name, exact: true }).click()
    const cards = CARDS.filter((c) => c.kind === kind.id)
    expect(cards.length).toBeGreaterThan(0)
    await expect(page.getByRole('radio')).toHaveCount(cards.length)
    for (const card of cards) await expect(page.getByRole('radio', { name: card.name, exact: true })).toBeVisible()
  }
  // Looking around does not change the card.
  await expect(page.getByRole('img', { name: `Your card: ${CARDS[0]!.name}` })).toBeVisible()
})

test('starting over goes back to the kind of the first card', async ({ page }) => {
  await page.goto('/')
  await choose(page, 'Love')
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('button', { name: 'Delete it' }).click()
  await expect(page.getByRole('radio', { name: CARDS[0]!.name, exact: true })).toBeChecked()
  // Also when only another kind was looked at.
  await page.getByRole('button', { name: 'Any day', exact: true }).click()
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('button', { name: 'Delete it' }).click()
  await expect(page.getByRole('radio', { name: CARDS[0]!.name, exact: true })).toBeChecked()
})

test('choosing a card changes the large card and survives a reload', async ({ page }) => {
  await page.goto('/')
  await choose(page, 'Love')
  await expect(page.getByRole('img', { name: 'Your card: Love' })).toBeVisible()
  await page.reload()
  await expect(page.getByRole('radio', { name: 'Love', exact: true })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Your card: Love' })).toBeVisible()
})

test('something moves on every card', async ({ page }) => {
  await page.goto('/')
  for (const card of CARDS) {
    await choose(page, card.name)
    expect(await page.locator('.card-life').evaluate((el) => el.getAnimations({ subtree: true }).length), card.name).toBeGreaterThan(0)
  }
})

test('what moves is where it is drawn', async ({ page }) => {
  await page.goto('/')
  // Where the middle of a moving thing is on the large card, from 0 to 1.
  const middle = (selector: string) => page.locator(selector).first().evaluate((el) => {
    const card = el.closest('svg')!.getBoundingClientRect()
    const box = el.getBoundingClientRect()
    return [(box.x + box.width / 2 - card.x) / card.width, (box.y + box.height / 2 - card.y) / card.height]
  })
  for (const [name, selector, x, y] of [['Fireworks', '.life-burst', 0.353, 0.344], ['Love', '.life-beat', 0.5, 0.49]] as const) {
    await choose(page, name)
    const [atX, atY] = await middle(selector)
    expect(Math.abs(atX! - x), name).toBeLessThan(0.03)
    expect(Math.abs(atY! - y), name).toBeLessThan(0.03)
  }
})

test('the keyboard picks a card', async ({ page }) => {
  await page.goto('/')
  await choose(page, 'Pines')
  await page.getByRole('radio', { name: 'Pines', exact: true }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(page.getByRole('radio', { name: 'Wreath', exact: true })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Your card: Wreath' })).toBeVisible()
})

test('the phone shows the whole grid without scrolling down', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'phone only')
  await page.goto('/')
  const last = await page.getByText('Paper trumpet', { exact: true }).boundingBox()
  expect(last!.y + last!.height).toBeLessThanOrEqual(page.viewportSize()!.height)
})

for (const width of [320, 390, 1280]) {
  test(`nothing scrolls sideways at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
