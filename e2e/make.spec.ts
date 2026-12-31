import { expect, test } from '@playwright/test'
import { encodeGift } from '../src/gift/link'
import { emptyGift, type Gift } from '../src/gift/types'

const draft = (change: Partial<Gift>) => encodeGift({ ...emptyGift(), ...change })

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
})

test('the first step opens, and Next and Back move between steps', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick a card')
  await expect(page.getByRole('button', { name: 'Card', exact: true })).toHaveAttribute('aria-current', 'step')
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Write your letter')
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick a card')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Write your letter')
})

test('the first step says that visits are counted, and what is not', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('We count visits, without cookies. What you write is never sent to us.')).toBeVisible()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('We count visits')).toHaveCount(0)
})

test('an empty letter stops at step 2 and says why', async ({ page }) => {
  await page.goto('/#send')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Write your letter')
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled()
  await expect(page.getByText('Write a few words to go on.')).toBeVisible()
})

test('a draft survives a reload, and Start over asks before it deletes', async ({ page }) => {
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem('seeded')) localStorage.setItem('dearfold.draft', value)
    sessionStorage.setItem('seeded', '1')
  }, draft({ letter: 'Dear you' }))
  await page.goto('/#wrap')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wrap it')
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('button', { name: 'Keep it' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Wrap it')
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('button', { name: 'Delete it' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick a card')
  expect(await page.evaluate(() => localStorage.getItem('dearfold.draft'))).toBeNull()
})

test('nothing scrolls sideways', async ({ page }) => {
  await page.addInitScript((value) => localStorage.setItem('dearfold.draft', value), draft({ letter: 'W'.repeat(1000) }))
  for (const step of ['card', 'letter', 'decorate', 'wrap', 'send']) {
    await page.goto(`/#${step}`)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), step).toBeLessThanOrEqual(0)
  }
})

test('a deleted letter stays deleted, also from the step with an empty text', async ({ page }) => {
  await page.addInitScript((value) => {
    if (!sessionStorage.getItem('seeded')) localStorage.setItem('dearfold.draft', value)
    sessionStorage.setItem('seeded', '1')
  }, draft({ letter: 'Dear you' }))
  await page.goto('/#decorate')
  await page.getByRole('button', { name: 'Add text' }).click()
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('button', { name: 'Delete it' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pick a card')
  expect(await page.evaluate(() => localStorage.getItem('dearfold.draft'))).toBeNull()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByRole('textbox', { name: 'Your letter' })).toHaveValue('')
})

test('two tabs share one draft', async ({ page, context }) => {
  await page.goto('/#letter')
  const other = await context.newPage()
  await other.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  await other.goto('/#letter')
  await other.getByRole('textbox', { name: 'Your letter' }).fill('Dear you')
  await expect(page.getByRole('textbox', { name: 'Your letter' })).toHaveValue('Dear you')
  await other.getByRole('button', { name: 'Start over' }).click()
  await other.getByRole('button', { name: 'Delete it' }).click()
  await expect(page.getByRole('textbox', { name: 'Your letter' })).toHaveValue('')
})
