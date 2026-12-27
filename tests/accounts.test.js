import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { openDatabase } from '../server/database.js'
import { createInvitation } from '../server/auth.js'
import { createApi } from '../server/api.js'

async function setup(t) {
  const db = openDatabase(':memory:')
  const api = createApi(db)
  const server = createServer(api)
  t.after(() => { server.close(); api.close() })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port

  async function send(path, method = 'GET', cookie = '', body = {}, origin = base) {
    const response = await fetch(base + '/api/' + path, {
      method, headers: { cookie, origin, 'content-type': 'application/json' },
      body: method === 'GET' ? undefined : JSON.stringify(body),
    })
    const setCookie = response.headers.get('set-cookie')
    if (setCookie) {
      assert.match(setCookie, /HttpOnly/)
      assert.match(setCookie, /SameSite=Lax/)
    }
    return { status: response.status, cookie: setCookie?.split(';')[0], data: await response.json() }
  }

  return { send, db }
}

test('authenticated recovery code issuance, single use, account isolation and revocation', async t => {
  const { db, send } = await setup(t)
  const member = { name: 'A', email: 'viewer@example.test', password: 'only-test-password' }
  const first = await send('register', 'POST', '', member)
  const original = first.data.recoveryCode
  assert.match(original, /^([A-F0-9]{4}-){7}[A-F0-9]{4}$/)
  assert.ok(!JSON.stringify(db.prepare('SELECT * FROM recovery_codes').all()).includes(original.replaceAll('-', '')))
  assert.equal((await send('session', 'GET', first.cookie)).data.recoveryCode, undefined)
  assert.equal((await send('recovery-code', 'POST', '')).status, 401)
  assert.equal((await send('recovery-code', 'POST', first.cookie, { current: 'incorrect' })).status, 400)
  const issue = await send('recovery-code', 'POST', first.cookie, { current: member.password })
  const reset = { email: member.email, password: 'replacement-password', code: issue.data.recoveryCode }
  assert.notEqual(reset.code, original)
  assert.equal((await send('recover', 'POST', '', { ...reset, code: original })).data.error, 'invalidCode')
  assert.equal((await send('recover', 'POST', '', { ...reset, email: 'other@example.test' })).data.error, 'invalidCode')
  assert.equal((await send('recover', 'POST', '', { ...reset, password: 'short' })).data.error, 'badPassword')
  db.exec('UPDATE users SET blocked = 1')
  assert.equal((await send('recover', 'POST', '', reset)).data.error, 'invalidCode')
  db.exec('UPDATE users SET blocked = 0')
  const results = await Promise.all([send('recover', 'POST', '', reset), send('recover', 'POST', '', reset)])
  assert.deepEqual(results.map(r => r.status).sort(), [200, 400])
  const recovered = results.find(r => r.status === 200)
  assert.ok(recovered.data.recoveryCode && recovered.data.recoveryCode !== reset.code)
  assert.equal(recovered.cookie, undefined)
  assert.equal((await send('session', 'GET', first.cookie)).data.user, null)
  assert.equal((await send('login', 'POST', '', member)).status, 401)
  const updated = await send('login', 'POST', '', { ...member, password: reset.password })
  assert.equal(updated.data.user.name, member.name)
  assert.equal(updated.data.user.role, 'user')
  assert.equal(updated.data.recoveryCode, undefined)
})

test('profile rejects invalid pictures without saving other changes', async t => {
  const { send } = await setup(t)
  const member = { name: 'A', email: 'viewer@example.test', password: 'only-test-password' }
  const { cookie } = await send('register', 'POST', '', member)
  for (const avatar of ['data:image/jpeg;base64,ZmFrZQ==', 'https://example.test', 'data:image/svg+xml,test']) {
    assert.equal((await send('profile', 'PATCH', cookie, { name: 'B', avatar })).data.error, 'badAvatar')
  }
  const { user } = (await send('session', 'GET', cookie)).data
  assert.equal(user.name, 'A')
  assert.equal(user.avatar, null)
})

test('authentication, account isolation, role changes, session revocation and one-time setup', async t => {
  const { db, send } = await setup(t)
  const member = { name: 'A', email: 'viewer@example.test', password: 'only-test-password' }
  const owner = { name: 'B', email: 'admin@example.test', password: 'different-test-password' }
  const invite = createInvitation(db)
  assert.equal((await send('admin/users')).status, 401)
  assert.equal((await send('register', 'POST', '', member, 'https://example.test')).status, 403)
  assert.equal((await send('register', 'POST', '', { ...member, password: 'weak' })).status, 400)
  const first = await send('register', 'POST', '', { ...member, role: 'admin' })
  assert.equal(first.data.user.role, 'user')
  assert.equal(first.data.user.password_hash, undefined)
  assert.notEqual(db.prepare('SELECT password_hash FROM users').get().password_hash, member.password)
  assert.equal((await send('register', 'POST', '', { ...member, email: member.email.toUpperCase() })).status, 409)
  assert.equal((await send('login', 'POST', '', { ...member, password: 'wrong' })).status, 401)
  assert.equal((await send('admin/users', 'GET', first.cookie)).status, 403)
  assert.equal((await send('admin/picks', 'PUT', first.cookie, { id: 'tt15239678', active: true })).status, 403)
  assert.equal((await send('favorites/tt15239678', 'PUT', first.cookie)).status, 200)
  const admin = await send('register', 'POST', '', { ...owner, invite })
  assert.equal(admin.data.user.role, 'admin')
  assert.equal(admin.data.favorites.length, 0)
  assert.equal((await send('login', 'POST', '', { ...member, invite })).status, 403)
  assert.equal((await send('admin/users/' + admin.data.user.id, 'PATCH', admin.cookie, { blocked: true })).status, 403)
  const target = 'admin/users/' + first.data.user.id
  assert.equal((await send(target, 'PATCH', admin.cookie, { blocked: true })).status, 200)
  assert.equal((await send('session', 'GET', first.cookie)).data.user, null)
  assert.equal((await send('login', 'POST', '', member)).status, 403)
  await send(target, 'PATCH', admin.cookie, { blocked: false })
  const login = await send('login', 'POST', '', member)
  assert.equal(login.data.favorites[0].id, 'tt15239678')
  const next = { name: 'New', current: member.password, password: 'new-password-test' }
  const updated = await send('profile', 'PATCH', login.cookie, next)
  assert.equal(updated.data.user.name, next.name)
  assert.equal((await send('session', 'GET', login.cookie)).data.user, null)
  assert.equal((await send('login', 'POST', '', member)).status, 401)
  assert.equal((await send(target, 'PATCH', admin.cookie, { role: 'admin' })).status, 200)
  assert.equal((await send('session', 'GET', updated.cookie)).data.user, null)
  const promoted = await send('login', 'POST', '', { ...member, password: next.password })
  assert.equal(promoted.data.user.role, 'admin')
  assert.equal((await send('admin/users', 'GET', promoted.cookie)).data.users.length, 2)
  assert.equal((await send('logout', 'POST', promoted.cookie)).status, 200)
  assert.equal((await send('admin/users', 'GET', promoted.cookie)).status, 401)
})
