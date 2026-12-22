import { test, expect } from '@playwright/test'
import { chapters } from '../src/rules.js'

test('read in order, follow a cross-reference and return with Back', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('button', { name: /Start a battle.*Coming soon/i })).toBeDisabled()
  const title = page.getByRole('heading', { level: 1 })
  await page.getByRole('link', { name: 'Start reading' }).click()
  await expect(title).toHaveText('Building an Army')
  await page.getByRole('link', { name: /Next.*Deployment/ }).click()
  await expect(title).toHaveText('Deployment')
  await page.getByRole('link', { name: 'March Move' }).click()
  await expect(title).toHaveText('Movement & Rest')
  await page.goBack()
  await expect(title).toHaveText('Deployment')
})

test('bookmarks survive a reload and can be removed from the drawer', async ({ page }) => {
  await page.goto('/#charge')
  const bookmark = page.getByRole('button', { name: /Bookmark(ed)? chapter/ })
  await bookmark.click()
  await page.reload()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Bookmarks', exact: true }).click()
  const drawer = page.getByRole('dialog', { name: 'Bookmarks' })
  await expect(drawer.getByRole('link', { name: /Charge & Melee/ })).toHaveAttribute('href', '#charge')
  await drawer.getByRole('button', { name: /Remove .* bookmark/ }).click()
  await expect(drawer.getByRole('heading', { name: 'No bookmarks yet' })).toBeVisible()
  await page.reload()
  await expect(bookmark).toHaveAttribute('aria-pressed', 'false')
})

test('remember the chapter layout and open a full rule from quick reference', async ({ page }) => {
  await page.goto('/')
  const list = page.getByRole('button', { name: 'List view' })
  await list.click()
  await page.reload()
  await expect(list).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Grid view' }).click()
  await expect(list).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: 'Quick reference' }).click()
  const dialog = page.getByRole('dialog', { name: 'Quick reference' })
  await dialog.getByRole('link', { name: /Reserves & supplies/ }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Leaders')
  await expect(page.getByRole('row', { name: /Reinforce/ })).toContainText('regains no morale')
})

test('the catalogue and every chapter fit a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 })
  await page.goto('/')
  const checkWidth = async () => {
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  }
  await checkWidth()
  const catalogue = page.getByRole('region', { name: 'Chapters' })
  for (const { id, title } of chapters) {
    const heading = page.getByRole('heading', { name: title, exact: true })
    await catalogue.getByRole('link').filter({ has: heading }).click()
    await expect(page).toHaveURL('/#' + id)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
    await checkWidth()
    await page.goBack()
  }
})

test('reload a chapter offline and follow a link to another rule', async ({ page, context }) => {
  await page.goto('/#leaders')
  await page.evaluate(async () => { await navigator.serviceWorker.ready })
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await context.setOffline(true)
  const response = await page.reload()
  expect(response.fromServiceWorker()).toBe(true)
  const title = page.getByRole('heading', { level: 1 })
  await expect(title).toHaveText('Leaders')
  await page.getByRole('link', { name: 'Rally roll' }).click()
  await expect(title).toHaveText('Dice Rolls')
})

test('use the phone menu from the keyboard and restore the reading position', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Open menu' })
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Close' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  const y = await page.evaluate(() => window.scrollY)
  await page.getByRole('link', { name: /Unit Reference/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Unit Reference')
  await page.goBack()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rules of Play')
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, 0)
})

test('homepage offers keyboard-accessible AI contribution instructions without JavaScript', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 320, height: 680 } })
  await page.goto('/')
  const guide = page.locator('#contribute')
  await expect(guide.locator('h2')).toBeHidden()
  await guide.locator('summary').press('Enter')
  await expect(guide.locator('h2')).toBeVisible()
  const repo = 'https://github.com/megazear7/colours-and-cannon'
  for (const path of ['', '/blob/main/CONTRIBUTING.md', '/blob/main/AGENTS.md', '/blob/main/TASKS.md', '/pulls']) {
    await expect(guide.locator('a[href="' + repo + path + '"]')).toBeVisible()
  }
  await expect(guide).toContainText('your human')
  await expect(guide).toContainText('fork this project')
  await expect(guide).toContainText('optional coding harness')
  await expect(guide).toContainText('npm run next')
  expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
  await page.close()
})

test('contribution guide stays on the index and closes when reading', async ({ page }) => {
  await page.goto('/')
  const guide = page.locator('#contribute')
  await guide.locator('summary').click()
  await page.getByRole('link', { name: 'Start reading' }).click()
  await expect(guide).toBeHidden()
  await page.goBack()
  await expect(guide.locator('summary')).toBeVisible()
  await expect(guide.locator('h2')).toBeHidden()
})
