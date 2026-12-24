import { expect, test, type Page } from '@playwright/test'
import { encodeGift, LONG_LINK } from '../src/gift/link'
import { sampleGift } from '../src/gift/sample'
import type { Gift } from '../src/gift/types'

const counted: { payload: Record<string, unknown> }[] = []

test.beforeEach(async ({ page, baseURL }) => {
  counted.length = 0
  await page.route('**/count', (route) => {
    counted.push(route.request().postDataJSON())
    return route.fulfill({ status: 200, body: '' })
  })
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
})

const start = async (page: Page, change: Partial<Gift> = {}) => {
  const value = encodeGift({ ...sampleGift, ...change })
  await page.addInitScript((v) => {
    if (!sessionStorage.getItem('seeded')) localStorage.setItem('dearfold.draft', v)
    sessionStorage.setItem('seeded', '1')
  }, value)
  await page.goto('/#send')
}

const linkField = (page: Page) => page.getByRole('textbox', { name: 'Link', exact: true })
const messageField = (page: Page) => page.getByRole('textbox', { name: 'Message', exact: true })
// The footer has a status line of its own, so only the one in the step is meant here.
const status = (page: Page) => page.getByRole('main').getByRole('status')
const sentEvents =() => counted.filter((c) => c.payload.name === 'sent')

test('copy link and copy message put the text on the clipboard and say so', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await start(page)
  const link = await linkField(page).inputValue()
  expect(link).toContain('/open#1.')
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(status(page)).toHaveText('Link copied.')
  await expect(page.getByRole('button', { name: 'Link copied' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link)
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible()

  const message = await messageField(page).inputValue()
  expect(message.endsWith(link)).toBe(true)
  await page.getByRole('button', { name: 'Copy message' }).click()
  await expect(status(page)).toHaveText('Message copied.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(message)
})

test('when copying is refused the text is selected and the page says to copy by hand', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } })
  })
  await start(page)
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(status(page)).toContainText('copy it by hand')
  await expect(linkField(page)).toBeFocused()
  expect(await page.evaluate(() => {
    const field = document.activeElement as HTMLTextAreaElement
    return field.value.slice(field.selectionStart, field.selectionEnd) === field.value
  })).toBe(true)
  expect(sentEvents()).toHaveLength(0)
})

test('Share is only there where the browser has it, and closing it is no error', async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }) })
  await start(page)
  await expect(page.getByRole('button', { name: 'Copy link' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Share' })).toHaveCount(0)
})

test('closing the share menu shows no error and counts nothing', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: () => Promise.reject(new DOMException('closed', 'AbortError')),
      configurable: true,
    })
  })
  await start(page)
  await page.getByRole('button', { name: 'Share' }).click()
  await expect(status(page)).toHaveText('')
  await page.waitForTimeout(200)
  expect(sentEvents()).toHaveLength(0)
})

test('sharing hands over the message and counts once', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      value: (data: ShareData) => { (window as unknown as { shared: ShareData }).shared = data; return Promise.resolve() },
      configurable: true,
    })
  })
  await start(page)
  await page.getByRole('button', { name: 'Share' }).click()
  await expect.poll(sentEvents).toHaveLength(1)
  const shared = await page.evaluate(() => (window as unknown as { shared: ShareData }).shared)
  expect(shared.text).toBe(await messageField(page).inputValue())
})

test('try opening it opens the real page in a new tab with the same letter', async ({ page }) => {
  await start(page)
  const tryIt = page.getByRole('link', { name: 'Try opening it' })
  await expect(tryIt).toHaveAttribute('target', '_blank')
  await expect(tryIt).toHaveAttribute('rel', /noopener/)
  await page.context().route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  const [tab] = await Promise.all([page.context().waitForEvent('page'), tryIt.click()])
  await tab.emulateMedia({ reducedMotion: 'reduce' })
  await tab.getByRole('button', { name: 'Unwrap it for me' }).click()
  await expect(tab.getByRole('region', { name: 'Your letter' })).toContainText('burned the cookies', { timeout: 15_000 })
})

test('the sent count holds only the page and the event, once per visit', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await start(page)
  await page.getByRole('button', { name: 'Copy link' }).click()
  await page.getByRole('button', { name: 'Copy message' }).click()
  await expect.poll(sentEvents).toHaveLength(1)
  const body = JSON.stringify(counted)
  expect(body).not.toContain('open#')
  expect(body).not.toContain(encodeGift(sampleGift).slice(2, 30))
  expect(body).not.toContain('burned')
  expect(sentEvents()[0]).toEqual({
    type: 'event',
    payload: expect.objectContaining({ url: '/', name: 'sent', title: '', website: 'test-site' }),
  })
  // Leaving and coming back is a new visit.
  await page.getByRole('button', { name: 'Back' }).click()
  await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect.poll(sentEvents).toHaveLength(2)
})

test('it says who can read it, about history and that it cannot be taken back', async ({ page }) => {
  await start(page)
  await expect(page.getByText('Anyone with this link can read the letter.')).toBeVisible()
  await expect(page.getByText(/browser history/)).toBeVisible()
  await expect(page.getByText(/can’t be taken back/)).toBeVisible()
  await expect(page.getByText(/This is a long link/)).toHaveCount(0)
})

test('a long link carries the note', async ({ page }) => {
  // Text that compresses badly makes the link longer than the limit.
  let seed = 7
  const noise = Array.from({ length: 1000 }, () => {
    seed = (seed * 1103515245 + 12345) % 2 ** 31
    return String.fromCharCode(0x4e00 + (seed % 20000))
  }).join('')
  await start(page, { letter: noise })
  expect((await linkField(page).inputValue()).length).toBeGreaterThan(LONG_LINK)
  await expect(page.getByText('This is a long link. Some apps cut long links, so ask them to tell you if it doesn’t open.')).toBeVisible()
})

test('nothing submits, no mailto, no request holds the letter', async ({ page }) => {
  await start(page)
  await expect(page.locator('form')).toHaveCount(0)
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0)
})

for (const width of [320, 390, 1280]) {
  test(`nothing scrolls sideways at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await start(page, { to: 'W'.repeat(30), from: 'W'.repeat(30) })
    await expect(linkField(page)).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}
