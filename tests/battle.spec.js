import { test, expect } from '@playwright/test'

async function ready(page) {
  await page.getByRole('button', { name: 'I’m ready' }).click()
}

async function pickLeaders(page, names) {
  for (const name of names) await page.getByRole('button', { name: new RegExp(name) }).click()
}

async function addUnit(page, name, count) {
  const card = page.locator('.roster-card').filter({ hasText: name })
  for (let i = 0; i < count; i++) await card.getByRole('button', { name: '+' }).click()
}

test('build armies, enter the table and show coloured unit-card circles', async ({ page }) => {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/#battle')
  await page.getByRole('button', { name: 'New battle' }).click()
  await page.getByRole('button', { name: 'Continue' }).click()
  await ready(page)
  await pickLeaders(page, ['Napoleon Bonaparte', 'Michel Ney'])
  await addUnit(page, 'Line Infantry', 2)
  await addUnit(page, 'Voltigeurs', 1)
  await page.getByRole('button', { name: 'Review army' }).click()
  await page.getByRole('button', { name: 'Lock army' }).click()
  await ready(page)
  await pickLeaders(page, ['Duke of Wellington', 'Thomas Picton'])
  await addUnit(page, 'Line Infantry', 2)
  await addUnit(page, 'Riflemen', 1)
  await page.getByRole('button', { name: 'Review army' }).click()
  await page.getByRole('button', { name: 'Lock army' }).click()

  await ready(page)
  await expect(page.getByRole('heading', { name: 'Secret entrances' })).toBeVisible()
  for (const select of await page.locator('select[data-entrance]').all()) await select.selectOption('A')
  await page.getByRole('button', { name: 'Lock entrances' }).click()
  await page.getByRole('button', { name: 'Done' }).click()

  await ready(page)
  await expect(page.getByRole('heading', { name: 'Secret entrances' })).toBeVisible()
  for (const select of await page.locator('select[data-entrance]').all()) await select.selectOption('B')
  await page.getByRole('button', { name: 'Lock entrances' }).click()
  await page.getByRole('button', { name: 'Done' }).click()

  for (let i = 0; i < 6; i++) {
    await ready(page)
    await expect(page.getByRole('button', { name: 'Complete entry' })).toBeVisible()
    await page.getByRole('button', { name: 'Complete entry' }).click()
    await page.getByRole('button', { name: 'Done' }).click()
  }

  let sawUnitOrders = false
  for (let i = 0; i < 8; i++) {
    await ready(page)
    await expect(page.getByRole('button', { name: 'Begin activation' })).toBeVisible()
    await page.getByRole('button', { name: 'Begin activation' }).click()
    if (await page.getByRole('button', { name: /Light Fire/ }).count()) {
      sawUnitOrders = true
      break
    }
    await page.getByRole('button', { name: /Strategize/ }).click()
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.getByRole('button', { name: 'Done' }).click()
  }
  expect(sawUnitOrders).toBe(true)
  const circles = page.locator('.stat-circle')
  await expect(circles.first()).toBeVisible()
  await expect(page.locator('.stat-circle.green, .stat-circle.yellow, .stat-circle.red, .stat-circle.dark-red').first()).toBeVisible()
  await expect(page.getByText('Morale').first()).toBeVisible()
  await expect(page.getByText('Energy').first()).toBeVisible()
  await expect(page.getByText('Casualties').first()).toBeVisible()
  await expect(page.getByRole('button', { name: /Light Fire/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Volley Fire/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Sustained Fire/ })).toHaveCount(0)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  expect(errors).toEqual([])
})

test('rulebook still opens from the battle home', async ({ page }) => {
  await page.goto('/#battle')
  await page.getByRole('button', { name: 'Read the rules' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Rules of Play')
})
