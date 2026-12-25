import { accountHandler } from '../server/api.js'
import { snapshotDatabase } from '../server/cloud.js'

export default accountHandler(snapshotDatabase(), true)
