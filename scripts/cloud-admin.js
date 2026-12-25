import { snapshotDatabase } from '../server/cloud.js'
import { createInvitation } from '../server/auth.js'

const site = new URL(process.argv[2])
if (site.protocol !== 'https:' || !site.hostname.endsWith('.vercel.app')) throw new Error('Expected a Vercel production URL')
const withDatabase = snapshotDatabase()
const invite = await withDatabase(db => createInvitation(db), true)
console.log(site.origin + '/#setup=' + invite)
