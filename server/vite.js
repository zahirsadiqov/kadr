import { createApi } from './api.js'

function attach(server) {
  const api = createApi()
  server.middlewares.use(api)
  server.httpServer?.once('close', api.close)
}

export const accountApi = {
  name: 'kadr-accounts',
  configureServer: attach,
  configurePreviewServer: attach,
}
