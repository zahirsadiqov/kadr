import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'
import { randomUUID } from 'node:crypto'

const baseURL = 'http://127.0.0.1:5199'
process.env.KADR_TEST_ID ??= randomUUID()
const testDB = resolve('.local', 'tests', process.env.KADR_TEST_ID + '.sqlite')

export default defineConfig({
  testDir: './tests/e2e',
  use: { baseURL, channel: 'chrome', viewport: { width: 1366, height: 850 } },
  webServer: {
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 5199 --strictPort',
    env: { KADR_DB: testDB, KADR_ORIGIN: baseURL },
    url: baseURL,
    reuseExistingServer: false,
  },
})
