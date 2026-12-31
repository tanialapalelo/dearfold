import { expect, test } from '@playwright/test'
import { encodeGift } from '../src/gift/link'
import { sampleGift } from '../src/gift/sample'

// Playwright hides scrollbars. On Windows and with a mouse they are always there and take room.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } })

test('the open letter lies still next to a scrollbar', async ({ page, isMobile }) => {
  test.skip(isMobile, 'phones lay their scrollbars over the page')
  await page.route('**/count', (route) => route.fulfill({ status: 200, body: '' }))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1366, height: 768 })
  for (const letter of ['Dear you', Array(13).fill('a line').join('\n')]) {
    await page.goto(`/open#${encodeGift({ ...sampleGift, letter, stickers: [], texts: [] })}`)
    await page.getByRole('button', { name: 'Unwrap it for me' }).click()
    await expect(page.getByRole('button', { name: 'Read it again' })).toBeVisible({ timeout: 15_000 })
    const widths = await page.evaluate(async () => {
      const seen: number[] = []
      for (let i = 0; i < 60; i++) {
        await new Promise(requestAnimationFrame)
        if (i >= 20) seen.push(document.querySelector('.sheet')!.clientWidth)
      }
      return new Set(seen).size
    })
    expect(widths).toBe(1)
  }
})
