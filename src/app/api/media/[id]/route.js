import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { PortfolioMedia } from '@/models/PortfolioMedia'

export async function GET(_request, context) {
  try {
    await connectDB()
    const { id } = await context.params

    if (!mongoose.isValidObjectId(id)) {
      return new NextResponse('Invalid media id', { status: 400 })
    }

    const media = await PortfolioMedia.findById(id).lean()
    if (!media || !media.data) {
      return new NextResponse('Not found', { status: 404 })
    }

    const buffer = Buffer.isBuffer(media.data)
      ? media.data
      : Buffer.from(media.data.buffer || media.data)

    const cacheControl = media.portfolioId
      ? 'public, max-age=31536000, immutable'
      : 'public, max-age=300'

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': media.contentType || 'image/jpeg',
        'Cache-Control': cacheControl,
      },
    })
  } catch (err) {
    console.error('GET /api/media/[id] failed:', err)
    return new NextResponse('Internal server error', { status: 500 })
  }
}
