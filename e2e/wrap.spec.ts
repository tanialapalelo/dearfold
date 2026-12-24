import { expect, test, type Page } from '@playwright/test'
import { PAPERS, RIBBON_COLORS, RIBBONS, TAPES } from '../src/gift/catalog'
import { decodeGift, encodeGift } from '../src/gift/link'
import { emptyGift, LIMITS, type Gift } from '../src/gift/types'

const draft = (change: Partial<Gift>) => encodeGift({ ...emptyGift(), letter: 'Dear you', ...change })

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
})

const seed = (page: Page, value: string) =>
  page.addInitScript((v) => {
    if (!sessionStorage.getItem('seeded')) localStorage.setItem('dearfold.draft', v)
    sessionStorage.setItem('seeded', '1')
  }, value)

const saved = async (page: Page): Promise<Gift> =>
  decodeGift(await page.evaluate(() => localStorage.getItem('dearfold.draft')!))!

const start = async (page: Page, change: Partial<Gift> = {}) => {
  await seed(page, draft(change))
  await page.goto('/#wrap')
}

const inside = (page: Page) => page.getByRole('textbox', { name: /inside the paper/i })
const to = (page: Page) => page.getByRole('textbox', { name: 'For', exact: true })
const from = (page: Page) => page.getByRole('textbox', { name: 'From', exact: true })
const choose = (page: Page, name: string) => page.getByRole('radio', { name, exact: true }).check({ force: true })

test('every paper, ribbon, colour and tape can be chosen by name', async ({ page }) => {
  await start(page)
  const groups = [['Paper', PAPERS], ['Ribbon', RIBBONS], ['Ribbon colour', RIBBON_COLORS], ['Tape', TAPES]] as const
  for (const [group, list] of groups) {
    for (const c of list) await expect(page.getByRole('group', { name: group, exact: true }).getByRole('radio', { name: c.name, exact: true })).toHaveCount(1)
  }
  await expect(page.locator('.paper-swatch')).toHaveCount(PAPERS.length)
})

test('a choice is saved at once and is still there after a reload', async ({ page }) => {
  await start(page)
  for (const name of ['Pine', 'Twine', 'Gold', 'Washi']) await choose(page, name)
  expect(await saved(page)).toMatchObject({ paper: 'pine', ribbon: 'twine', ribbonColor: 'gold', tape: 'washi' })
  await page.reload()
  for (const name of ['Pine', 'Twine', 'Gold', 'Washi']) await expect(page.getByRole('radio', { name, exact: true })).toBeChecked()
})

test('the sky follows the paper', async ({ page }) => {
  await start(page)
  const sky = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--table'))
  const before = await sky()
  await choose(page, 'Kraft')
  await expect.poll(sky).not.toBe(before)
})

test('the ribbon colours are off when there is no ribbon', async ({ page }) => {
  await start(page)
  const gold = page.getByRole('radio', { name: 'Gold', exact: true })
  await expect(gold).toBeEnabled()
  await choose(page, 'None')
  await expect(gold).toBeDisabled()
  await choose(page, 'Bow')
  await expect(gold).toBeEnabled()
})

test('the words inside stop at the limit, say when they show, and may be empty', async ({ page }) => {
  await start(page)
  await expect(page.getByText(/torn/i)).toBeVisible()
  await inside(page).fill('x'.repeat(LIMITS.inside))
  await inside(page).press('End')
  await page.keyboard.type('more')
  expect((await inside(page).inputValue()).length).toBe(LIMITS.inside)
  await inside(page).fill('')
  await expect(page.getByRole('button', { name: 'Next' })).toBeEnabled()
  expect((await saved(page)).inside).toBe('')
})

test('For and From stop at the limit, show on the tag and are kept', async ({ page }) => {
  await start(page)
  await to(page).fill('you')
  await from(page).fill('me')
  await expect(page.locator('.tag')).toContainText('for you')
  await expect(page.locator('.tag')).toContainText('from me')
  await to(page).fill('x'.repeat(LIMITS.name))
  await to(page).press('End')
  await page.keyboard.type('more')
  expect((await to(page).inputValue()).length).toBe(LIMITS.name)
  await to(page).fill('')
  await from(page).fill('')
  await expect(page.locator('.tag')).toHaveCount(0)
  await to(page).fill('you')
  await inside(page).fill('miss you')
  await page.reload()
  await expect(to(page)).toHaveValue('you')
  await expect(inside(page)).toHaveValue('miss you')
})

test('typing the words inside keeps up with the keys', async ({ page }) => {
  await start(page)
  await inside(page).click()
  await page.keyboard.type('miss you so much', { delay: 20 })
  await expect(inside(page)).toHaveValue('miss you so much')
  expect((await saved(page)).inside).toBe('miss you so much')
})

test('the gift stays in view while choosing', async ({ page }) => {
  await start(page)
  await from(page).scrollIntoViewIfNeeded()
  const box = (await page.getByRole('img', { name: 'Your wrapped gift' }).boundingBox())!
  expect(box.y + box.height).toBeGreaterThan(0)
  expect(box.y).toBeLessThan(page.viewportSize()!.height / 2)
})

for (const width of [320, 390, 1280]) {
  test(`nothing scrolls sideways at ${width} wide with 30 wide letters`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await start(page, { to: 'W'.repeat(LIMITS.name), from: 'W'.repeat(LIMITS.name), inside: 'W'.repeat(LIMITS.inside) })
    await expect(to(page)).toHaveValue('W'.repeat(LIMITS.name))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
