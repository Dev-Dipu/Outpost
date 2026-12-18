import dns from 'node:dns'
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

const uri = process.env.MONGODB_URI
if (!uri) {
  console.error('MONGODB_URI is not set in .env.local')
  process.exit(1)
}

if (uri.startsWith('mongodb+srv://')) {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
}

await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 })

const [pRes, mRes, cRes, uRes] = await Promise.all([
  mongoose.connection.db.collection('portfolios').deleteMany({}),
  mongoose.connection.db.collection('portfoliomedias').deleteMany({}),
  mongoose.connection.db.collection('comments').deleteMany({}),
  mongoose.connection.db.collection('users').deleteMany({}),
])

console.log(
  `Cleared all collections: ${pRes.deletedCount} portfolios, ${mRes.deletedCount} media, ${cRes.deletedCount} comments, ${uRes.deletedCount} users`,
)
await mongoose.disconnect()
