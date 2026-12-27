import test from 'node:test'
import assert from 'node:assert/strict'
import { BlobPreconditionFailedError } from '@vercel/blob'
import { openDatabase } from '../server/database.js'
import { snapshotDatabase } from '../server/cloud.js'
import { listPicks, setPick } from '../server/library.js'

test('independent cloud requests preserve concurrent edits without public or stale reads', async () => {
  const db = openDatabase(':memory:')
  db.exec('DROP TABLE avatars; DROP TABLE recovery_codes')
  let bytes = db.serialize()
  db.close()
  let version = 0
  const storage = {
    async get(path, options) {
      assert.deepEqual(options, { access: 'private', useCache: false })
      return { stream: new Response(bytes).body, blob: { etag: 'W/"' + version + '"' } }
    },
    async put(path, data, options) {
      assert.equal(options.access, 'private')
      if (options.ifMatch !== '"' + version + '"') throw new BlobPreconditionFailedError()
      version++
      bytes = data
    },
  }
  const run = snapshotDatabase(storage)
  await run(conn => {
    assert.ok(conn.prepare('SELECT * FROM avatars').all())
    assert.ok(conn.prepare('SELECT * FROM recovery_codes').all())
  }, false)
  await Promise.all(['tt15239678', 'tt0816692'].map(id => run(conn => setPick(conn, id, true), true)))
  assert.deepEqual((await run(listPicks, false)).sort(), ['tt0816692', 'tt15239678'])
  assert.equal(version, 2)
  await assert.rejects(run(conn => { setPick(conn, 'tt15239678', false); throw new Error('aborted') }, true))
  assert.equal((await run(listPicks, false)).length, 2)
})
