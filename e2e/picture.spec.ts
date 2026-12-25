import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { encodeGift } from '../src/gift/link'
import { sampleGift } from '../src/gift/sample'
import type { Gift } from '../src/gift/types'

test.beforeEach(async ({ page, baseURL }) => {
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  page.on('pageerror', (error) => { throw error })
  page.on('console', (message) => { if (message.type() === 'error') throw new Error(message.text()) })
  page.on('request', (request) => {
    if (!request.url().startsWith(baseURL!) && !/^(data|blob):/.test(request.url())) throw new Error(`outside request: ${request.url()}`)
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

async function read(page: Page, change: Partial<Gift> = {}) {
  await page.goto(`/open#${encodeGift({ ...sampleGift, ...change })}`)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await expect(save(page)).toBeVisible({ timeout: 15_000 })
}
const save = (page: Page) => page.getByRole('button', { name: 'Save as picture' })
const size = (png: Buffer) => [png.readUInt32BE(16), png.readUInt32BE(20)]

test('a computer downloads the picture', async ({ page, isMobile }) => {
  test.skip(isMobile, 'a phone shares it')
  await read(page)
  const [download] = await Promise.all([page.waitForEvent('download'), save(page).click()])
  expect(download.suggestedFilename()).toBe('letter.png')
  expect(size(readFileSync(await download.path()))).toEqual([1080, 1920])
  await expect(page.locator('.flat-copy')).toHaveCount(0)
})

test('a phone gets the picture in its share menu, without the link', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a computer downloads it')
  await page.addInitScript(() => {
    const shared: unknown[] = []
    Object.assign(window, { shared })
    navigator.canShare = () => true
    navigator.share = async (data) => { shared.push({ keys: Object.keys(data!), type: data!.files![0]!.type, size: data!.files![0]!.size }) }
  })
  await read(page)
  await save(page).click()
  await expect.poll(() => page.evaluate(() => (window as unknown as { shared: unknown[] }).shared)).toEqual([
    { keys: ['files'], type: 'image/png', size: expect.any(Number) },
  ])
})

test('a browser inside an app shows the picture to press and hold', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a computer downloads it')
  await page.addInitScript(() => { navigator.canShare = () => false })
  await read(page)
  await save(page).click()
  const picture = page.getByRole('dialog', { name: 'Your letter as a picture' })
  await expect(picture).toBeVisible()
  expect(await picture.getByRole('img').evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])).toEqual([1080, 1920])
  await picture.getByRole('button', { name: 'Close' }).click()
  await expect(picture).toHaveCount(0)
})
