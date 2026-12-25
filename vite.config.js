import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { accountApi } from './server/vite.js'

export default defineConfig({
  plugins: [react(), accountApi],
  server: {
    host: '127.0.0.1',
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local/**', '**/*.sqlite*'] },
    watch: { ignored: ['**/.local/**'] },
  },
})
