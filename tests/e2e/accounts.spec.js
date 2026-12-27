import { expect, test } from '@playwright/test'
import { resolve } from 'node:path'
import { openDatabase } from '../../server/database.js'
import { createInvitation } from '../../server/auth.js'

const password = 'test-only-secret'

async function enter(page, email, name) {
  const form = page.locator('.account-dialog')
  if (name) await form.locator('input[name=name]').fill(name)
  await form.locator('input[name=email]').fill(email)
  await form.locator('input[name=password]').fill(password)
  await form.locator('button[type=submit]').click()
  if (name) await page.getByText('Kodu saxladım', { exact: true }).click()
  await expect(form).not.toBeVisible()
  await expect(page.locator('.profile-toggle')).toBeVisible()
}

async function signout(page) {
  await page.locator('.profile-toggle').click()
  await page.getByText('Çıxış et', { exact: true }).click()
  await expect(page.locator('.login-link')).toBeVisible()
}

test.beforeEach(async ({ page }) => {
  await page.route('https://v3-cinemeta.strem.io/**', route => route.fulfill({ json: { metas: [] } }))
})

test('member favorites survive sign-out and remain separate from guest favorites', async ({ page }) => {
  await page.goto('/')
  await page.locator('.login-link').click()
  await page.getByText('Qeydiyyatdan keç').click()
  await enter(page, 'viewer@example.test', 'Aysel')
  const favorite = page.locator('.hero .favorite')
  await favorite.click()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await page.reload()
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await signout(page)
  await expect(favorite).toHaveAttribute('aria-pressed', 'false')
  await page.locator('.login-link').click()
  await enter(page, 'viewer@example.test')
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/#admin')
  await expect(page.locator('main')).toContainText('Yalnız adminlər')
  expect((await page.request.get('/api/admin/users')).status()).toBe(403)
})

test('first administrator setup, role controls and Kadr picks', async ({ page, request, baseURL }) => {
  const member = await request.post('/api/register', {
    headers: { Origin: baseURL },
    data: { name: 'Leyla', email: 'member@example.test', password },
  })
  expect(member.ok()).toBeTruthy()
  const db = openDatabase(resolve('.local', 'tests', process.env.KADR_TEST_ID + '.sqlite'))
  const invite = createInvitation(db)
  db.close()
  await page.goto('/#setup=' + invite)
  await expect(page.locator('.setup-label')).toBeVisible()
  await expect(page).not.toHaveURL(/setup=/)
  await enter(page, 'owner@example.test', 'Elvin')
  await expect(page.locator('.member-list')).toContainText('owner@example.test')
  const row = page.locator('.member-row').filter({ hasText: 'member@example.test' })
  await row.getByText('Blokla', { exact: true }).click()
  await page.getByText('Təsdiqlə', { exact: true }).click()
  await expect(row).toContainText('Bloklanıb')
  await row.getByText('Bloku aç').click()
  await page.getByText('Təsdiqlə', { exact: true }).click()
  await row.getByText('Admin et').click()
  await page.getByText('Təsdiqlə', { exact: true }).click()
  await expect(row.locator('.member-role')).toHaveText('Admin')
  await page.getByRole('button', { name: 'Kadr seçimi', exact: true }).click()
  await page.locator('.pick-film').first().click()
  await expect(page.locator('.pick-film').first()).toHaveAttribute('aria-pressed', 'true')
  await page.locator('.brand').first().click()
  await expect(page.locator('.collection h2').first()).toHaveText('Kadr seçimi')
  await expect(page.locator('.collection').first().locator('.card-title')).toHaveText('Oppenheimer')
  await page.locator('.profile-toggle').click()
  await page.getByText('Admin paneli').click()
  await page.locator('.pick-grid').waitFor({ state: 'hidden' })
  await page.getByRole('button', { name: 'Kadr seçimi', exact: true }).click()
  await page.locator('.pick-film').first().click()
  await expect(page.locator('.pick-film').first()).toHaveAttribute('aria-pressed', 'false')
})

test('mobile sign up and account settings', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 750 })
  await page.goto('/')
  await page.locator('.login-link').click()
  await page.getByText('Qeydiyyatdan keç').click()
  await enter(page, 'mobile@example.test', 'Mobile')
  await page.locator('.profile-toggle').click()
  await page.getByText('Hesab ayarları').click()
  const photo = page.locator('.account-dialog input[type=file]')
  await photo.setInputFiles({ name: 'image.png', mimeType: 'image/png', buffer: Buffer.from('bad data') })
  await expect(page.locator('.account-dialog [role=alert]')).toContainText('Şəkil açılmadı')
  await photo.setInputFiles('public/images/shorts/spring.webp')
  await expect(page.locator('.avatar-editor img')).toBeVisible()
  await page.locator('.account-dialog input[name=name]').fill('Nigar')
  await page.getByText('Yadda saxla', { exact: true }).click()
  await expect(page.locator('.profile-toggle img')).toBeVisible()
  await page.reload()
  await expect(page.locator('.profile-toggle img')).toBeVisible()
  await page.locator('.profile-toggle').click()
  await page.locator('.profile-entry').click()
  await page.getByText('Şəkli sil', { exact: true }).click()
  await page.getByText('Yadda saxla', { exact: true }).click()
  await expect(page.locator('.profile-toggle')).toContainText('N')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(360)
})

test('generate, save and use a personal recovery code', async ({ page }) => {
  const email = 'recovery@example.test'
  await page.goto('/')
  await page.locator('.login-link').click()
  await page.getByText('Qeydiyyatdan keç').click()
  await enter(page, email, 'Arzu')
  await page.locator('.profile-toggle').click()
  await page.locator('.profile-entry').click()
  await page.getByText('Bərpa kodu yarat').click()
  await page.locator('input[name=current]').fill(password)
  await page.locator('.account-dialog button[type=submit]').click()
  const code = await page.locator('.backup-panel code').innerText()
  expect(code).toMatch(/^[A-F0-9-]{39}$/)
  const [download] = await Promise.all([
    page.waitForEvent('download'), page.getByText('Endir', { exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe('kadr-recovery.txt')
  await page.getByText('Kodu saxladım').click()
  await signout(page)
  await page.setViewportSize({ width: 360, height: 740 })
  await page.locator('.login-link').click()
  await page.locator('input[name=email]').fill(email)
  await page.locator('.forgot-link').click()
  await expect(page.locator('input[name=email]')).toHaveValue(email)
  await page.locator('input[name=code]').fill(code)
  const next = 'replacement-password'
  await page.locator('input[name=password]').fill(next)
  await page.locator('input[name=confirm]').fill(next)
  await page.locator('.account-dialog button[type=submit]').click()
  await expect(page.locator('.backup-panel code')).toBeVisible()
  expect(await page.locator('.backup-panel code').innerText()).not.toBe(code)
  await page.locator('.backup-panel .primary').click()
  await page.locator('input[name=password]').fill(next)
  await page.locator('.account-dialog button[type=submit]').click()
  await expect(page.locator('.profile-toggle')).toBeVisible()
})
