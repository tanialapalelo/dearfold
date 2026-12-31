import { expect, test, type Page } from '@playwright/test'
import { STICKER_GROUPS } from '../src/gift/catalog'
import { encodeGift } from '../src/gift/link'
import { emptyGift, LIMITS, type Gift } from '../src/gift/types'

const draft = (change: Partial<Gift> = {}) => encodeGift({ ...emptyGift(), letter: 'Dear you, I kept thinking about the winter.', ...change })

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

const onSheet = (page: Page, name: string) => page.locator('.sheet').getByRole('button', { name, exact: true })
const tool = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const add = async (page: Page, name: string) => {
  await tool(page, STICKER_GROUPS.find((g) => g.stickers.some((s) => s.name === name))!.name).click()
  await tool(page, `Add ${name}`).click()
}
const spotOf = (button: ReturnType<typeof onSheet>) =>
  button.evaluate((el) => ({ x: parseInt((el as HTMLElement).style.left), y: parseInt((el as HTMLElement).style.top), size: parseInt((el as HTMLElement).style.width) }))

async function drag(page: Page, from: { x: number; y: number }, by: { x: number; y: number }) {
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x + by.x / 2, from.y + by.y / 2, { steps: 4 })
  await page.mouse.move(from.x + by.x, from.y + by.y, { steps: 4 })
  await page.mouse.up()
}

const centre = async (button: ReturnType<typeof onSheet>) => {
  const box = (await button.boundingBox())!
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
}

test('every kind of sticker can be picked, and shows its stickers', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  for (const group of STICKER_GROUPS) {
    await page.getByRole('button', { name: group.name, exact: true }).click()
    await expect(page.getByRole('button', { name: group.name, exact: true })).toHaveAttribute('aria-pressed', 'true')
    const box = page.getByRole('group', { name: group.name, exact: true })
    for (const s of group.stickers) await expect(box.getByRole('button', { name: `Add ${s.name}`, exact: true })).toHaveCount(1)
    await expect(page.getByRole('button', { name: /^Add (?!text)/ })).toHaveCount(group.stickers.length)
  }
})

test('a tap adds a sticker and selects it', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Bear')
  await expect(onSheet(page, 'Bear on the letter')).toHaveAttribute('aria-pressed', 'true')
  await add(page, 'Bear')
  await expect(page.locator('.sheet').getByRole('button', { name: 'Bear on the letter' })).toHaveCount(2)
})

test('added text has a field to type in, and an empty one is removed', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await tool(page, 'Add text').click()
  await page.getByRole('textbox', { name: 'Text' }).fill('Happy you')
  await expect(onSheet(page, 'Text: Happy you')).toBeVisible()
  await page.getByRole('textbox', { name: 'Text' }).fill('')
  await add(page, 'Fox')
  await expect(page.locator('.sheet').getByRole('button')).toHaveCount(1)
  await tool(page, 'Add text').click()
  await tool(page, 'Next').click()
  await tool(page, 'Back').click()
  await expect(page.locator('.sheet').getByRole('button')).toHaveCount(1)
})

test('buttons make it bigger, smaller, turn it, and delete it', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Cat')
  const cat = onSheet(page, 'Cat on the letter')
  const first = (await spotOf(cat)).size
  await tool(page, 'Bigger').click()
  expect((await spotOf(cat)).size).toBeGreaterThan(first)
  await tool(page, 'Smaller').click()
  await tool(page, 'Smaller').click()
  expect((await spotOf(cat)).size).toBeLessThan(first)
  await tool(page, 'Turn right').click()
  await expect(cat).toHaveCSS('transform', /matrix\(0\.96/)
  await tool(page, 'Turn left').click()
  await tool(page, 'Turn left').click()
  await expect(cat).toHaveCSS('transform', /matrix\(0\.96.*-0\.25/)
  await tool(page, 'Delete').click()
  await expect(cat).toHaveCount(0)
})

test('arrow keys move the selected sticker by whole units', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Rabbit')
  const rabbit = onSheet(page, 'Rabbit on the letter')
  await rabbit.focus()
  const before = await spotOf(rabbit)
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Shift+ArrowLeft')
  const after = await spotOf(rabbit)
  expect(after.x).toBe(before.x - 9)
  expect(after.y).toBe(before.y + 1)
})

test('the middle stays on the sheet and the size within the limits', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Star')
  const star = onSheet(page, 'Star on the letter')
  await star.focus()
  for (let i = 0; i < 60; i++) await page.keyboard.press('Shift+ArrowLeft')
  expect((await spotOf(star)).x).toBe(0)
  while (await tool(page, 'Bigger').isEnabled()) await tool(page, 'Bigger').click()
  expect((await spotOf(star)).size).toBe(LIMITS.stickerSize.max)
  await expect(tool(page, 'Bigger')).toBeDisabled()
})

test('at the limit adding is off and a sentence says why', async ({ page }) => {
  const stickers = Array.from({ length: LIMITS.stickers }, (_, i) => ({ id: 'bear', x: 20 + i * 15, y: 60 + i * 10, size: 40, turn: 0 }))
  const texts = Array.from({ length: LIMITS.texts }, (_, i) => ({ text: `Hi ${i}`, x: 60, y: 300 + i * 20, size: 20, turn: 0 }))
  await seed(page, draft({ stickers, texts }))
  await page.goto('/#decorate')
  await expect(tool(page, 'Add Balloon')).toBeDisabled()
  await expect(tool(page, 'Add text')).toBeDisabled()
  await expect(page.getByText(/20 stickers/)).toBeVisible()
  await expect(page.getByText(/5 texts/)).toBeVisible()
})

test('only the selected thing stops the page from scrolling', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Bear')
  await add(page, 'Fox')
  await expect(onSheet(page, 'Fox on the letter')).toHaveCSS('touch-action', 'none')
  await expect(onSheet(page, 'Bear on the letter')).toHaveCSS('touch-action', 'auto')
  await expect(page.locator('.sheet')).toHaveCSS('touch-action', 'auto')
})

test('a dragged sticker is in the same place after a reload and on /open', async ({ page, context }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Penguin')
  const penguin = onSheet(page, 'Penguin on the letter')
  const sheet = page.locator('.sheet')
  const share = async (button: typeof penguin) => {
    const s = (await sheet.boundingBox())!
    const b = (await button.boundingBox())!
    return { x: (b.x + b.width / 2 - s.x) / s.width, y: (b.y + b.height / 2 - s.y) / s.width }
  }
  const start = await share(penguin)
  await drag(page, await centre(penguin), { x: 40, y: 50 })
  const moved = await share(penguin)
  expect(moved.x).toBeGreaterThan(start.x + 0.05)
  expect(moved.y).toBeGreaterThan(start.y + 0.05)

  await page.reload()
  await expect(penguin).toBeVisible()
  const reloaded = await share(penguin)
  expect(Math.abs(reloaded.x - moved.x)).toBeLessThan(0.01)
  expect(Math.abs(reloaded.y - moved.y)).toBeLessThan(0.01)

  const link = await page.evaluate(() => localStorage.getItem('dearfold.draft'))
  const other = await context.newPage()
  await other.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  await other.goto(`/open#${link}`)
  await other.getByRole('button', { name: 'Unwrap it for me' }).click()
  await other.getByRole('button', { name: 'Show it all' }).click()
  const there = other.locator('.sheet img.sticker')
  await expect(there).toHaveCount(1)
  // The card may still be settling, so look until it stops moving.
  await expect.poll(async () => {
    const s = (await other.locator('.sheet').boundingBox())!
    const b = (await there.boundingBox())!
    return Math.max(Math.abs((b.x + b.width / 2 - s.x) / s.width - moved.x), Math.abs((b.y + b.height / 2 - s.y) / s.width - moved.y))
  }).toBeLessThan(0.01)
})

for (const width of [320, 390, 1280]) {
  test(`nothing scrolls sideways at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await seed(page, draft({ stickers: [{ id: 'bear', x: 360, y: 40, size: 160, turn: 30 }] }))
    await page.goto('/#decorate')
    await tool(page, 'Add text').click()
    await page.getByRole('textbox', { name: 'Text' }).fill('x'.repeat(LIMITS.text))
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  })
}

test('the letter and the thing on it stay in view while it is changed', async ({ page }) => {
  await seed(page, draft())
  await page.goto('/#decorate')
  await add(page, 'Scarf')
  await tool(page, 'Bigger').click()
  await expect(onSheet(page, 'Scarf on the letter')).toBeInViewport({ ratio: 0.99 })
  await tool(page, 'Add text').click()
  await page.keyboard.type('Merry Christmas')
  await tool(page, 'Delete').hover()
  await expect(onSheet(page, 'Text: Merry Christmas')).toBeInViewport({ ratio: 0.99 })
})

test('a long text wraps inside the sheet, here and on /open', async ({ page }) => {
  const text = 'Merry Christmas from all of us at home, and come over soon!'
  const link = draft({ texts: [{ text, x: 180, y: 240, size: LIMITS.textSize.max, turn: 0 }] })
  const inside = async () => {
    const s = (await page.locator('.sheet').boundingBox())!
    const t = (await page.locator('.added-text').boundingBox())!
    expect(t.x).toBeGreaterThanOrEqual(s.x)
    expect(t.x + t.width).toBeLessThanOrEqual(s.x + s.width)
    return t.height / s.width
  }
  await seed(page, link)
  await page.goto('/#decorate')
  await page.evaluate(() => document.fonts.ready)
  const here = await inside()
  await page.goto(`/open#${link}`)
  await page.getByRole('button', { name: 'Unwrap it for me' }).click()
  await page.getByRole('button', { name: 'Show it all' }).click()
  await expect(page.locator('.decorations.waiting')).toHaveCount(0)
  // The card is still swinging open, so measure until it lies flat.
  await expect(async () => expect(Math.abs((await inside()) - here)).toBeLessThan(0.02)).toPass({ timeout: 5000 })
})

test('nothing moves without a button held', async ({ page, isMobile }) => {
  test.skip(isMobile, 'needs a mouse')
  await seed(page, draft({ stickers: [{ id: 'bear', x: 180, y: 100, size: 60, turn: 0 }], texts: [{ text: 'hello', x: 180, y: 380, size: 24, turn: 0 }] }))
  await page.goto('/#decorate')
  await tool(page, 'Add text').click()
  await page.getByRole('textbox', { name: 'Text' }).fill('second')
  await onSheet(page, 'Text: hello').click()
  await page.getByRole('textbox', { name: 'Text' }).fill('')
  const before = await spotOf(onSheet(page, 'Bear on the letter'))
  const from = await centre(onSheet(page, 'Text: second'))
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(5, 5)
  await page.mouse.up()
  const bear = await centre(onSheet(page, 'Bear on the letter'))
  await page.mouse.move(bear.x - 10, bear.y)
  await page.mouse.move(bear.x + 10, bear.y, { steps: 5 })
  expect(await spotOf(onSheet(page, 'Bear on the letter'))).toEqual(before)
})
