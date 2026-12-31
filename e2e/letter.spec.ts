import { expect, test, type Page } from '@playwright/test'
import { FONT_KINDS, FONTS, INKS } from '../src/gift/catalog'
import { encodeGift } from '../src/gift/link'
import { emptyGift, LIMITS, type Gift } from '../src/gift/types'

const draft = (change: Partial<Gift>) => encodeGift({ ...emptyGift(), ...change })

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

const field = (page: Page) => page.getByRole('textbox', { name: 'Your letter' })

const showKindOf = (page: Page, font: (typeof FONTS)[number]) =>
  page.getByRole('button', { name: FONT_KINDS.find((k) => k.id === font.kind)!.name, exact: true }).click()

const SAMPLE = 'Dear you, I kept thinking about the winter we burned the cookies and ate them anyway. '.repeat(8).slice(0, 600)

test('the letter starts empty with a placeholder, has a counter and a limit', async ({ page }) => {
  await page.goto('/#letter')
  await expect(field(page)).toHaveValue('')
  await expect(field(page)).toHaveAttribute('placeholder', /.+/)
  await expect(page.getByText('0 of 1,000')).toBeVisible()
  await field(page).fill('Hello')
  await expect(page.getByText('5 of 1,000')).toBeVisible()
  await field(page).fill('x'.repeat(LIMITS.letter))
  await field(page).press('End')
  await page.keyboard.type('more')
  await expect(page.getByText('1,000 of 1,000')).toBeVisible()
  expect((await field(page).inputValue()).length).toBe(LIMITS.letter)
})

test('fonts and inks can be chosen, named, and the text changes at once', async ({ page }) => {
  await seed(page, draft({ letter: 'Dear you' }))
  await page.goto('/#letter')
  for (const f of FONTS) {
    await showKindOf(page, f)
    await expect(page.getByRole('radio', { name: f.name, exact: true })).toHaveCount(1)
    await expect(page.getByText(f.name, { exact: true })).toHaveCSS('font-family', f.family)
  }
  await page.getByRole('radio', { name: 'Typewriter', exact: true }).check({ force: true })
  await expect(field(page)).toHaveCSS('font-family', /Cutive Mono/)
  for (const i of INKS) await expect(page.getByRole('radio', { name: i.name, exact: true })).toHaveCount(1)
  await page.getByRole('radio', { name: 'Red', exact: true }).check({ force: true })
  await expect(page.getByText('Colour: Red')).toBeVisible()
  await expect(field(page)).toHaveCSS('color', 'rgb(178, 32, 46)')
})

test('Next is off for white space only and works after typing', async ({ page }) => {
  await page.goto('/#letter')
  const next = page.getByRole('button', { name: 'Next' })
  await field(page).fill('   \n ')
  await expect(next).toBeDisabled()
  await field(page).fill('Dear you')
  await expect(next).toBeEnabled()
})

test('text, font and ink are still there after a reload', async ({ page }) => {
  await page.goto('/#letter')
  await field(page).fill('Dear you')
  await page.getByRole('button', { name: 'Printed', exact: true }).click()
  await page.getByRole('radio', { name: 'Book', exact: true }).check({ force: true })
  await page.getByRole('radio', { name: 'Plum', exact: true }).check({ force: true })
  await page.reload()
  await expect(field(page)).toHaveValue('Dear you')
  await expect(page.getByRole('radio', { name: 'Book', exact: true })).toBeChecked()
  await expect(page.getByRole('radio', { name: 'Plum', exact: true })).toBeChecked()
})

test('the field grows with the text and has no scrollbar of its own', async ({ page }) => {
  await page.goto('/#letter')
  const before = (await field(page).boundingBox())!.height
  await field(page).fill(SAMPLE + SAMPLE)
  const after = await field(page).evaluate((el) => ({ h: el.getBoundingClientRect().height, extra: el.scrollHeight - el.clientHeight }))
  expect(after.h).toBeGreaterThan(before)
  expect(after.extra).toBeLessThanOrEqual(0)
})

test('the text is big enough that a tap does not zoom the page', async ({ page }) => {
  await page.goto('/#letter')
  for (const f of FONTS) {
    await showKindOf(page, f)
    await page.getByText(f.name, { exact: true }).click()
    const size = await field(page).evaluate((el) => parseFloat(getComputedStyle(el).fontSize))
    expect(size).toBeGreaterThanOrEqual(16)
  }
})

test('the letter breaks lines in the same places here and on /open', async ({ page, context }) => {
  await seed(page, draft({ letter: SAMPLE }))
  await page.goto('/#letter')
  await expect(field(page)).toHaveValue(SAMPLE)
  await page.evaluate(() => document.fonts.ready)
  const here = await field(page).evaluate((el) => el.getBoundingClientRect().height / el.getBoundingClientRect().width)
  const other = await context.newPage()
  await other.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  await other.goto(`/open#${draft({ letter: SAMPLE })}`)
  await other.getByRole('button', { name: 'Unwrap it for me' }).click()
  await other.getByRole('button', { name: 'Show it all' }).click()
  const text = other.locator('.letter-text')
  await expect(text).toHaveText(SAMPLE)
  await other.evaluate(() => document.fonts.ready)
  const there = await text.evaluate((el) => el.getBoundingClientRect().height / el.getBoundingClientRect().width)
  expect(Math.abs(here - there)).toBeLessThan(0.02)
})

test('the line being typed stays above the buttons', async ({ page }) => {
  await page.goto('/#letter')
  await field(page).fill('One more line about the winter.\n'.repeat(25))
  await field(page).press('ControlOrMeta+End')
  await page.keyboard.type('and the last words')
  // The field is as tall as its text, so its last line is at its bottom edge.
  const gap = () => page.evaluate(() => {
    const buttons = [...document.querySelectorAll('button')].find((b) => b.textContent === 'Next')!
    return buttons.getBoundingClientRect().top - document.querySelector('textarea')!.getBoundingClientRect().bottom
  })
  await expect.poll(gap).toBeGreaterThanOrEqual(0)
})

test('only the sheet shows that the letter is being written', async ({ page }) => {
  await page.goto('/#letter')
  await field(page).click()
  await expect(field(page)).toHaveCSS('outline-style', 'none')
  await expect(page.locator('.sheet')).toHaveCSS('outline-style', 'solid')
})

for (const width of [320, 390, 1280]) {
  for (const letter of ['Dear you', 'x'.repeat(LIMITS.letter)]) {
    test(`nothing scrolls sideways at ${width} wide with ${letter.length} letters`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await seed(page, draft({ letter }))
      await page.goto('/#letter')
      await expect(field(page)).toHaveValue(letter)
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
    })
  }
}
