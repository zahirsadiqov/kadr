import { openDatabase } from './database.js'
import { createInvitation } from './auth.js'

const db = openDatabase()
try {
  const origin = process.env.KADR_ORIGIN || 'http://127.0.0.1:5173'
  console.log(new URL('/#setup=' + createInvitation(db), origin).href)
} catch (error) {
  if (error.code !== 'alreadyAdmin') throw error
  console.error('Admin artıq mövcuddur. Digər adminləri idarəetmə panelindən təyin edə bilərsən.')
  process.exitCode = 1
} finally {
  db.close()
}
