import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB, getDbErrorDetails } from '@/lib/db'
import { attachVisitorCookie, resolveUserIdentity } from '@/lib/identity'
import { Portfolio } from '@/models/Portfolio'
import { Comment } from '@/models/Comment'
import { serializeComment } from '@/lib/portfolioHelpers'

export async function POST(request, context) {
  try {
    await connectDB()
    const { id } = await context.params
    const identity = await resolveUserIdentity(request)
    const { user } = identity

    if (!mongoose.isValidObjectId(id)) {
      const res = NextResponse.json(
        { error: 'Invalid portfolio id.' },
        { status: 400 },
      )
      return attachVisitorCookie(res, identity)
    }

    const body = await request.json().catch(() => ({}))
    const text =
      typeof body?.text === 'string' ? body.text.trim().slice(0, 500) : ''

    if (!text) {
      const res = NextResponse.json(
        { error: 'Comment text is required.' },
        { status: 400 },
      )
      return attachVisitorCookie(res, identity)
    }

    const portfolio = await Portfolio.findById(id).select('submittedBy').lean()
    if (!portfolio) {
      const res = NextResponse.json(
        { error: 'Portfolio not found.' },
        { status: 404 },
      )
      return attachVisitorCookie(res, identity)
    }

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

    const created = await Comment.create({
      portfolioId: id,
      userId: user._id,
      handle: user.handle,
      text,
      timeLabel,
      isSeed: false,
    })

    const response = NextResponse.json(
      {
        comment: serializeComment(
          created.toObject(),
          user._id,
          portfolio.submittedBy,
        ),
      },
      { status: 201 },
    )

    return attachVisitorCookie(response, identity)
  } catch (err) {
    const dbErr = getDbErrorDetails(err)
    console.warn('POST /api/portfolios/[id]/comments failed:', err?.message || err)
    return NextResponse.json(
      { error: dbErr.message },
      { status: dbErr.status },
    )
  }
}
