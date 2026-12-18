import fs from 'node:fs'
import path from 'node:path'
import mongoose from 'mongoose'

const envPath = path.resolve(process.cwd(), '.env.local')
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match && !process.env[match[1]]) {
      process.env[match[1]] = match[2]
    }
  }
}

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/outpost'
await mongoose.connect(uri)

const portfoliosRes = await mongoose.connection.db
  .collection('portfolios')
  .deleteMany({ isSeed: true })
const commentsRes = await mongoose.connection.db
  .collection('comments')
  .deleteMany({ isSeed: true })

console.log(
  `Cleared seed data: ${portfoliosRes.deletedCount} portfolios, ${commentsRes.deletedCount} comments`,
)
await mongoose.disconnect()
