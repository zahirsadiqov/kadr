import { put } from '@vercel/blob'
import { openDatabase } from '../server/database.js'
import { snapshotPath } from '../server/cloud.js'

// Cloud accounts start empty. No local database is read.
if (!process.env.BLOB_READ_WRITE_TOKEN) throw new Error('Missing private store token')
const db = openDatabase(':memory:')
try {
  await put(snapshotPath, Buffer.from(db.serialize()), {
    access: 'private', addRandomSuffix: false, allowOverwrite: false,
    contentType: 'application/octet-stream',
  })
  console.log('Empty private store initialized')
} finally {
  db.close()
}
