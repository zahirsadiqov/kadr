import { localCatalog } from '../src/data/catalog.js'
import { parseMovie } from '../src/services/cinemeta.js'
import { check } from './auth.js'
import { transaction } from './database.js'

const catalog = new Map(localCatalog.map(movie => [movie.id, movie]))

export function listPicks(db) {
  return db.prepare('SELECT film_id FROM picks ORDER BY rowid DESC').all().map(row => row.film_id)
}

export function setPick(db, id, active) {
  check(catalog.has(id) && typeof active === 'boolean', 400, 'invalid')
  if (active) db.prepare('INSERT OR IGNORE INTO picks VALUES(?)').run(id)
  else db.prepare('DELETE FROM picks WHERE film_id = ?').run(id)
}

export function accountData(db, user) {
  const rows = user ? db.prepare('SELECT film_id, metadata FROM favorites WHERE user_id = ? ORDER BY rowid DESC').all(user.id) : []
  const favorites = rows.map(row => catalog.get(row.film_id) || parseMovie(JSON.parse(row.metadata))).filter(Boolean)
  return { user, favorites, picks: listPicks(db) }
}

export function saveFavorite(db, userId, id, body, active) {
  const local = catalog.has(id)
  check(local || /^tt\d{5,12}$/.test(id), 400, 'invalid')
  if (!active) {
    db.prepare('DELETE FROM favorites WHERE user_id = ? AND film_id = ?').run(userId, id)
    return
  }
  // Rebuild poster URLs and player data from the ID, never accept media URLs from the client.
  check(local || (typeof body.title === 'string' && body.title.length > 0 && body.title.length <= 500), 400, 'invalid')
  const meta = local ? {} : { type: 'movie', id, name: body.title, year: String(body.year || '').slice(0, 4) }
  db.prepare('INSERT OR IGNORE INTO favorites VALUES(?, ?, ?)').run(userId, id, JSON.stringify(meta))
}

export function users(db) {
  return db.prepare(`SELECT id, name, email, role, blocked, created_at AS createdAt
    FROM users ORDER BY id DESC`).all()
}

export function changeUser(db, adminId, targetId, body) {
  check(targetId !== adminId, 403, 'selfChange')
  transaction(db, () => {
    check(db.prepare("SELECT 1 FROM users WHERE id = ? AND role = 'admin' AND blocked = 0").get(adminId), 403, 'forbidden')
    const user = db.prepare('SELECT role, blocked FROM users WHERE id = ?').get(targetId)
    check(user, 404, 'invalid')
    if (typeof body.blocked === 'boolean') {
      db.prepare('UPDATE users SET blocked = ? WHERE id = ?').run(Number(body.blocked), targetId)
    } else {
      check(['user', 'admin'].includes(body.role) && !user.blocked, 400, 'invalid')
      db.prepare('UPDATE users SET role = ? WHERE id = ?').run(body.role, targetId)
    }
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(targetId)
  })
}
