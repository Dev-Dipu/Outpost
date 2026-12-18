import dns from 'node:dns'
import mongoose from 'mongoose'

const globalForMongoose = globalThis

if (!globalForMongoose._outpostMongoose) {
  globalForMongoose._outpostMongoose = { conn: null, promise: null }
}

const cached = globalForMongoose._outpostMongoose

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn
  }

  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/outpost'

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
