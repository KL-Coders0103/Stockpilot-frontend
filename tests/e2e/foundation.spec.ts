import { expect, test } from '@playwright/test'

test('initial route renders the login placeholder', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveURL(/\/login$/)
  await expect(
    page.getByRole('heading', { name: 'Business login' }),
  ).toBeVisible()
})

test('unknown routes render the not-found page', async ({ page }) => {
  await page.goto('/unknown-route')
  await expect(page.getByRole('heading', { name: /404/ })).toBeVisible()
})
