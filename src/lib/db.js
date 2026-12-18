import dns from 'node:dns'
import mongoose from 'mongoose'

const globalForMongoose = globalThis

if (!globalForMongoose._outpostMongoose) {
  globalForMongoose._outpostMongoose = { conn: null, promise: null }
}

const cached = globalForMongoose._outpostMongoose

function normalizeMongoUri(rawUri) {
  const trimmed = String(rawUri || '').trim()
  // Strip trailing slashes after the database name (e.g. /outpost/ -> /outpost)
  // so the MongoDB driver does not treat the trailing slash as part of the db name.
  return trimmed.replace(/\/([^/?#]+)\/+(\?|$)/, '/$1$2')
}

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn
  }

  const uri = normalizeMongoUri(
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/outpost',
  )

  // Node.js c-ares DNS on Windows can fail SRV lookups on local router resolvers
  if (!process.env.VERCEL && uri.startsWith('mongodb+srv://')) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1'])
    } catch {
      // Ignore if environment disallows overriding DNS servers
    }
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
      })
      .then((m) => m)
      .catch((err) => {
        cached.promise = null
        throw err
      })
  }

  cached.conn = await cached.promise
  return cached.conn
}

export function getDbErrorDetails(err) {
  const msg = String(err?.message || '')
  const code = err?.code
  const name = String(err?.name || '')

  if (code === 8000 || /bad auth|authentication failed/i.test(msg)) {
    return {
      isDbError: true,
      status: 503,
      message:
        'Database authentication failed. Check MONGODB_URI credentials in .env.local.',
    }
  }

  if (
    name.includes('MongoServerSelectionError') ||
    name.includes('MongoNetworkError') ||
    /ECONNREFUSED|ENOTFOUND|querySrv|timed out|Server selection timed out/i.test(
      msg,
    )
  ) {
    return {
      isDbError: true,
      status: 503,
      message:
        'Database is unreachable. Check MONGODB_URI or start your local MongoDB service.',
    }
  }

  return {
    isDbError: false,
    status: 500,
    message: 'Internal server error',
  }
}
