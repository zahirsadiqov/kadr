import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { transaction } from './database.js'
import { avatarBytes } from './avatar.js'

const derive = promisify(scrypt)
const options = { N: 65536, r: 8, p: 2, maxmem: 96 * 1024 * 1024 }
const lifetime = 7 * 24 * 60 * 60
const token = () => randomBytes(32).toString('base64url')
const digest = value => createHash('sha256').update(value).digest('hex')

export function check(condition, status, code) {
  if (!condition) throw Object.assign(new Error(code), { status, code })
}

export function displayName(input) {
  const name = typeof input === 'string' ? input.trim().replace(/\s+/g, ' ') : ''
  check(name.length > 0 && name.length <= 50, 400, 'badName')
  return name
}

export async function hashPassword(password) {
  check(typeof password === 'string' && password.length >= 10 && password.length <= 128, 400, 'badPassword')
  const salt = randomBytes(16).toString('hex')
  const key = await derive(password, salt, 64, options)
  return salt + ':' + key.toString('hex')
}

async function matches(password, stored) {
  const [salt, hash] = stored?.split(':') || ['0'.repeat(32), '0'.repeat(128)]
  const key = await derive(password, salt, 64, options)
  return timingSafeEqual(key, Buffer.from(hash, 'hex')) && !!stored
}

export function createInvitation(db) {
  const secret = token()
  transaction(db, () => {
    check(!db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get(), 409, 'alreadyAdmin')
    db.prepare('INSERT OR REPLACE INTO setup VALUES(1, ?, ?)').run(digest(secret), Date.now() + 30 * 60_000)
  })
  return secret
}

export async function authenticate(db, body, register) {
  const { password, invite } = body
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  check(email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), 400, 'badEmail')
  check(typeof password === 'string' && password.length <= 128, 400, 'badPassword')
  const name = register && displayName(body.name)
  const getByEmail = db.prepare('SELECT * FROM users WHERE email = ?')
  const previous = getByEmail.get(email)
  let hash
  if (register) {
    hash = await hashPassword(password)
  } else {
    check(await matches(password, previous?.password_hash), 401, 'invalidLogin')
  }

  return transaction(db, () => {
    const existing = getByEmail.get(email)
    if (register) {
      check(!existing, 409, 'emailInUse')
      db.prepare('INSERT INTO users(name, email, password_hash, created_at) VALUES(?, ?, ?, ?)')
        .run(name, email, hash, Date.now())
    } else {
      check(existing && existing.password_hash === previous.password_hash, 401, 'invalidLogin')
      check(!existing.blocked, 403, 'accountBlocked')
    }
    // The local administrator link may be redeemed only once, including across processes.
    if (invite) {
      check(typeof invite === 'string' &&
        db.prepare('DELETE FROM setup WHERE digest = ? AND expires > ?').run(digest(invite), Date.now()).changes &&
        !db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get(), 403, 'invalidInvite')
      db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email)
      db.prepare('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = ?)').run(email)
    }
    const { id } = getByEmail.get(email)
    return { id, recoveryCode: register || invite ? issueCode(db, id) : undefined }
  })
}

function issueCode(db, id) {
  const raw = randomBytes(16).toString('hex').toUpperCase()
  db.prepare('INSERT OR REPLACE INTO recovery_codes(user_id, digest) VALUES(?, ?)').run(id, digest(raw))
  return raw.match(/.{4}/g).join('-')
}

async function confirmPassword(db, id, current) {
  const user = db.prepare('SELECT password_hash FROM users WHERE id = ? AND blocked = 0').get(id)
  check(user, 401, 'sessionEnded')
  check(typeof current === 'string' && current.length <= 128 && await matches(current, user.password_hash), 400, 'wrongCurrent')
  return user.password_hash
}

export async function replaceCode(db, id, current) {
  const previous = await confirmPassword(db, id, current)
  return transaction(db, () => {
    check(db.prepare('SELECT 1 FROM users WHERE id = ? AND password_hash = ? AND blocked = 0')
      .get(id, previous), 401, 'sessionEnded')
    return issueCode(db, id)
  })
}

export async function recoverPassword(db, body) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const code = typeof body.code === 'string' ? body.code.replace(/[\s-]/g, '').toUpperCase() : ''
  check(/^[A-F0-9]{32}$/.test(code), 400, 'invalidCode')
  const key = digest(code)
  const user = db.prepare(`SELECT u.id FROM users u JOIN recovery_codes r ON u.id = r.user_id
    WHERE u.email = ? AND u.blocked = 0 AND r.digest = ?`).get(email, key)
  check(user, 400, 'invalidCode')
  const hash = await hashPassword(body.password)
  return transaction(db, () => {
    check(db.prepare('DELETE FROM recovery_codes WHERE user_id = ? AND digest = ?')
      .run(user.id, key).changes, 400, 'invalidCode')
    check(db.prepare('UPDATE users SET password_hash = ? WHERE id = ? AND blocked = 0')
      .run(hash, user.id).changes, 400, 'invalidCode')
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(user.id)
    return issueCode(db, user.id)
  })
}

export async function updateAccount(db, id, body) {
  const name = displayName(body.name)
  const avatar = avatarBytes(body.avatar)
  check(avatar !== false, 400, 'badAvatar')
  const previous = body.password && await confirmPassword(db, id, body.current)
  const hash = body.password && await hashPassword(body.password)
  return transaction(db, () => {
    if (avatar === null) db.prepare('DELETE FROM avatars WHERE user_id = ?').run(id)
    else if (avatar) db.prepare('INSERT OR REPLACE INTO avatars(user_id, jpeg) VALUES(?, ?)').run(id, avatar)
    if (!hash) {
      db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, id)
      return
    }
    check(db.prepare('UPDATE users SET name = ?, password_hash = ? WHERE id = ? AND password_hash = ? AND blocked = 0')
      .run(name, hash, id, previous).changes, 401, 'sessionEnded')
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id)
    return issueCode(db, id)
  })
}

function cookieDigest(req) {
  const value = req.headers.cookie?.match(/(?:^|;\s*)kadr_session=([\w-]{43})(?:;|$)/)?.[1]
  return value ? digest(value) : null
}

export function currentUser(db, req) {
  const key = cookieDigest(req)
  if (!key) return null
  const user = db.prepare(`SELECT u.id, u.email, u.name, u.role, u.created_at AS createdAt
    FROM users u JOIN sessions s ON s.user_id = u.id
    WHERE s.digest = ? AND s.expires > ? AND u.blocked = 0`).get(key, Date.now()) || null
  if (!user) return null
  const photo = db.prepare('SELECT jpeg FROM avatars WHERE user_id = ?').get(user.id)
  user.avatar = photo ? 'data:image/jpeg;base64,' + Buffer.from(photo.jpeg).toString('base64') : null
  return user
}

export function setSession(db, req, res, userId) {
  const now = Date.now()
  const value = userId ? token() : ''
  db.prepare('DELETE FROM sessions WHERE digest = ? OR expires <= ?').run(cookieDigest(req), now)
  if (userId) {
    db.prepare('INSERT INTO sessions VALUES(?, ?, ?)').run(digest(value), userId, now + lifetime * 1000)
    req.headers.cookie = 'kadr_session=' + value
  } else {
    req.headers.cookie = ''
  }
  const secure = req.socket.encrypted || process.env.KADR_ORIGIN?.startsWith('https://')
  res.setHeader('Set-Cookie', 'kadr_session=' + value + '; Path=/; HttpOnly; SameSite=Lax; Max-Age=' +
    (userId ? lifetime : 0) + (secure ? '; Secure' : ''))
}
