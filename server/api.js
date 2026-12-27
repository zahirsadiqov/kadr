import { openDatabase } from './database.js'
import { authenticate, check, currentUser, recoverPassword, replaceCode, setSession, updateAccount } from './auth.js'
import { accountData, users, changeUser, saveFavorite, setPick, listPicks } from './library.js'

async function readJSON(req, cloud, limit) {
  const origin = process.env.KADR_ORIGIN || (cloud || req.socket.encrypted ? 'https://' : 'http://') + req.headers.host
  check(req.headers.origin === origin && req.headers['sec-fetch-site'] !== 'cross-site', 403, 'forbidden')
  check(req.headers['content-type']?.split(';')[0] === 'application/json', 415, 'invalid')
  let raw = ''
  if (cloud && req.body !== undefined) {
    raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
    check(raw.length <= limit, 413, 'invalid')
  } else {
    req.setEncoding('utf8')
    for await (const chunk of req) {
      raw += chunk
      check(raw.length <= limit, 413, 'invalid')
    }
  }
  try {
    const body = JSON.parse(raw)
    if (body && typeof body === 'object' && !Array.isArray(body)) return body
  } catch { /* handled below */ }
  check(false, 400, 'invalid')
}

function limitAttempts() {
  const entries = new Map()
  return address => {
    const now = Date.now()
    for (const [key, item] of entries) if (item.expires <= now) entries.delete(key)
    const rate = entries.get(address) || { count: 0, expires: now + 60_000 }
    entries.set(address, rate)
    check(++rate.count <= 15, 429, 'tooMany')
  }
}

export function createApi(db = openDatabase()) {
  const middleware = accountHandler(action => action(db))
  middleware.close = () => db.close()
  return middleware
}

export function accountHandler(withDatabase, cloud = false) {
  const limit = limitAttempts()
  async function handle(db, req, res, path, method, body) {
    const user = currentUser(db, req)
    if (method === 'GET' && path === '/session') return accountData(db, user)
    if (method === 'POST' && (path === '/login' || path === '/register')) {
      const { id, recoveryCode } = await authenticate(db, body, path === '/register')
      setSession(db, req, res, id)
      return { ...accountData(db, currentUser(db, req)), recoveryCode }
    }
    if (method === 'POST' && path === '/recover') {
      return { recoveryCode: await recoverPassword(db, body) }
    }
    if (method === 'POST' && path === '/logout') {
      setSession(db, req, res, null)
      return accountData(db, null)
    }

    check(user, 401, 'sessionEnded')
    if (method === 'POST' && path === '/recovery-code') {
      return { recoveryCode: await replaceCode(db, user.id, body.current) }
    }
    if (method === 'PATCH' && path === '/profile') {
      const recoveryCode = await updateAccount(db, user.id, body)
      if (body.password) setSession(db, req, res, user.id)
      return { ...accountData(db, currentUser(db, req)), recoveryCode }
    }
    const favorite = path.match(/^\/favorites\/([\w-]+)$/)
    if (favorite && ['PUT', 'DELETE'].includes(method)) {
      saveFavorite(db, user.id, favorite[1], body, method === 'PUT')
      return { ok: true }
    }

    check(user.role === 'admin', 403, 'forbidden')
    if (method === 'GET' && path === '/admin/users') return { users: users(db) }
    const target = path.match(/^\/admin\/users\/(\d+)$/)
    if (target && method === 'PATCH') {
      changeUser(db, user.id, Number(target[1]), body)
      return { users: users(db) }
    }
    if (method === 'PUT' && path === '/admin/picks') {
      setPick(db, body.id, body.active)
      return { picks: listPicks(db) }
    }
    check(false, 404, 'invalid')
  }

  return async (req, res, next) => {
    if (!cloud && !req.url.startsWith('/api/')) return next()
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      const { method } = req
      const url = new URL(req.url, 'http://localhost')
      const path = cloud && url.pathname === '/api/kadr'
        ? '/' + (url.searchParams.get('route') || req.query?.route || '')
        : url.pathname.slice(4)
      const body = method === 'GET' ? null : await readJSON(req, cloud, path === '/profile' ? 73728 : 8192)
      if (['/register', '/login', '/profile', '/recover', '/recovery-code'].includes(path) && method !== 'GET') {
        limit((cloud && req.headers['x-vercel-forwarded-for']) || req.socket.remoteAddress)
      }
      // Keep each attempt isolated. Send a new session cookie only after its write commits.
      const result = await withDatabase(async db => {
        const request = { headers: { cookie: req.headers.cookie }, socket: { encrypted: cloud || req.socket.encrypted } }
        const headers = {}
        const response = { setHeader: (name, value) => { headers[name] = value } }
        const data = await handle(db, request, response, path, method, body)
        return { data, headers }
      }, method !== 'GET')
      for (const [key, value] of Object.entries(result.headers)) res.setHeader(key, value)
      res.end(JSON.stringify(result.data))
    } catch (error) {
      if (!error.status) console.error('Kadr API', error.code || error.name)
      res.statusCode = error.status || 500
      res.end(JSON.stringify({ error: error.status ? error.code : 'serverError' }))
    }
  }
}
