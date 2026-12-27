import { BlobPreconditionFailedError, get, put } from '@vercel/blob'
import { ensureProfileTables, openDatabase } from './database.js'

export const snapshotPath = 'accounts/kadr.sqlite'
const access = 'private'

// Small private installation. Each invocation owns a separate in-memory connection.
// A stale writer must replay its operation against the new snapshot, never overwrite it.
export function snapshotDatabase(storage = { get, put }) {
  return async function withDatabase(action, write) {
    for (let attempt = 0; attempt < 4; attempt++) {
      const snapshot = await storage.get(snapshotPath, { access, useCache: false })
      if (!snapshot?.stream || !snapshot.blob.etag) throw new Error('Account storage not initialized')
      const db = openDatabase(':memory:')
      try {
        db.deserialize(new Uint8Array(await new Response(snapshot.stream).arrayBuffer()))
        ensureProfileTables(db)
        const result = await action(db)
        if (write) {
          // The CDN prefixes a compressed GET's tag with W/. Blob writes
          // expect the quoted object tag returned by HEAD, without that prefix.
          const tag = snapshot.blob.etag.replace(/^W\//, '')
          await storage.put(snapshotPath, Buffer.from(db.serialize()), {
            access, ifMatch: tag, addRandomSuffix: false,
            contentType: 'application/octet-stream',
          })
        }
        return result
      } catch (error) {
        if (!(error instanceof BlobPreconditionFailedError) || attempt === 3) throw error
      } finally {
        db.close()
      }
    }
  }
}
