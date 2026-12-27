import { expect, test } from '@playwright/test'

const result = { id: 'tt0234215', type: 'movie', name: 'The Matrix Reloaded', releaseInfo: '2003' }

test.beforeEach(async ({ page }) => {
  await page.route('https://images.metahub.space/**', route =>
    route.fulfill({ path: 'public/images/posters/tt0133093.webp', contentType: 'image/webp' }))
  await page.route('https://v3-cinemeta.strem.io/**', route => {
    const path = route.request().url()
    if (path.includes('/meta/')) return route.fulfill({ json: {
      meta: { ...result, runtime: '138 min', genres: ['Action'], director: ['Lana Wachowski'],
        cast: ['Keanu Reeves'], description: 'Neo returns to the Matrix.' },
    } })
    return route.fulfill({ json: { metas: path.includes('search=Reloaded') ? [result] : [] } })
  })
  await page.route('https://query.wikidata.org/**', route => route.fulfill({ json: {
    results: { bindings: [{ actorLabel: { value: 'Keanu Reeves' }, partLabel: { value: 'Neo' } }] },
  } }))
  await page.goto('/')
})

test('developer contact links work across screen sizes, themes and languages', async ({ page }) => {
  const footer = page.getByRole('contentinfo')
  const links = footer.locator('address a')
  await expect(links).toHaveCount(4)
  expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href')))).toEqual([
    'tel:+994515858517', 'mailto:zahirsadiqov075@gmail.com',
    'https://github.com/zahirsadiqov', 'https://www.linkedin.com/in/zahir-sadiqov-601596292/',
  ])
  await expect(footer).toContainText('Saytı hazırladı')
  await page.locator('.theme').click()
  await page.locator('.language').click()
  await page.getByText('Русский', { exact: true }).click()
  await expect(footer).toContainText('Разработчик сайта')
  for (const width of [1440, 1024, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 800 })
    await footer.scrollIntoViewIfNeeded()
    expect(await footer.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true)
    await expect(footer.getByRole('link', { name: 'LinkedIn' })).toBeInViewport()
  }
})

test('carousel, dialog and favorites persist after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'Növbəti' }).first().click()
  await expect(page.locator('h1 img')).toHaveAttribute('alt', 'Interstellar')
  await page.getByRole('button', { name: 'Ətraflı' }).click()
  await page.locator('dialog .favorite').click()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Sevimlilər', exact: true }).click()
  await expect(page.locator('.card-title')).toHaveText('Interstellar')
  await page.reload()
  await page.locator('.movie-card .favorite').click()
  await expect(page.locator('.empty-state h2')).toHaveText('Hələ sevimli filmin yoxdur')
})

test('genre navigation, sorting, language and theme', async ({ page }) => {
  await page.getByRole('button', { name: 'Janrlar' }).click()
  await page.getByRole('button', { name: 'Romantika', exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Romantika')
  await page.locator('select').selectOption('byRating')
  await expect(page.locator('.card-title').first()).toHaveText('Forrest Gump')
  await page.locator('.theme').click()
  await page.locator('.language').click()
  await expect(page.locator('.language-menu button')).toHaveCount(3)
  await page.getByText('Русский').click()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('Мелодрамы')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.locator('.language').click()
  await page.getByText('English', { exact: true }).click()
  await expect(page.locator('h1')).toHaveText('Romance')
})

test('search combines local and remote titles, fetches movie details, and clears', async ({ page }) => {
  const input = page.getByRole('textbox')
  await input.fill('Ulduzlararası')
  await expect(page.locator('.card-title')).toHaveText('Interstellar')
  await input.fill('Reloaded')
  await page.getByRole('button', { name: result.name, exact: true }).click()
  await expect(page.locator('dialog')).toContainText('Lana Wachowski')
  await expect(page.locator('dialog .character-list')).toContainText('Neo')
  await expect(page.locator('dialog .movie-story p')).toContainText('Neo returns')
  await page.keyboard.press('Escape')
  await input.fill('zzznothing')
  await expect(page.locator('.empty-state h2')).toHaveText('Film tapılmadı')
  await input.press('Escape')
  await expect(page.locator('.hero')).toBeVisible()
})

test('synopsis and lead roles appear in details and under the player on all screen sizes', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', route => route.fulfill({ body: '' }))
  for (const width of [1366, 768, 360]) {
    await page.setViewportSize({ width, height: 810 })
    await page.locator('.hero .glass:not(.favorite)').click()
    const dialog = page.locator('.movie-dialog')
    for (const playing of [false, true]) {
      if (playing) await dialog.locator('.dialog-actions .primary').click()
      await expect(dialog.locator('.movie-story p')).toContainText('Pol Atreydes')
      await expect(dialog.locator('.character-list li').first()).toContainText('Paul Atreides')
      await expect(dialog.locator('.character-list li').first()).toContainText('Timothée Chalamet')
      expect(await dialog.evaluate(el => el.scrollWidth <= el.clientWidth)).toBeTruthy()
    }
    await page.keyboard.press('Escape')
  }
})

test('mobile search, menu and full movies remain accessible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('.search-box button').first().click()
  await page.getByRole('textbox').fill('sintel')
  await expect(page.locator('.card-title')).toHaveText('Sintel')
  await page.locator('.search-box button').last().click()
  await page.locator('.mobile-toggle').click()
  await page.getByRole('button', { name: 'Janrlar' }).click()
  await page.getByRole('button', { name: 'Qısametrajlı filmlər' }).click()
  await expect(page.locator('.movie-grid .movie-card')).toHaveCount(6)
  await page.locator('.open-movie').first().click()
  await expect(page.locator('dialog .primary')).toHaveText('Filmi izlə')
  expect(await page.evaluate(() => document.body.scrollWidth)).toBe(390)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Səssiz kino' }).click()
  await expect(page.locator('h1')).toHaveText('Səssiz kino')
  await page.locator('.open-movie').first().click()
  await expect(page.locator('dialog .external-link')).toContainText('Wikimedia Commons')
})

test('an unavailable API keeps the local library usable', async ({ page }) => {
  await page.route('https://v3-cinemeta.strem.io/**', route => route.abort())
  await page.getByRole('textbox').fill('Interstellar')
  await expect(page.locator('[role=alert]')).toBeVisible()
  await expect(page.locator('.card-title')).toHaveText('Interstellar')
  await page.locator('.open-movie').click()
  await expect(page.locator('dialog')).toContainText('Christopher Nolan')
})
