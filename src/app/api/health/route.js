import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'

export async function GET() {
  try {
    await connectDB()
    return NextResponse.json({
      ok: true,
      dbState: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    })
  } catch (err) {
    return NextResponse.json(
      { ok: false, dbState: 'error', error: err.message },
      { status: 500 },
    )
  }
}
