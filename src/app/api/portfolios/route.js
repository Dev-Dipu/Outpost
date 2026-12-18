import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB } from '@/lib/db'
import { attachVisitorCookie, resolveUserIdentity } from '@/lib/identity'
import { captureHeroScreenshot } from '@/lib/heroCapture'
import { Portfolio } from '@/models/Portfolio'
import { PortfolioMedia } from '@/models/PortfolioMedia'
import { User } from '@/models/User'
import {
  buildLeaderboard,
  formatSubmittedPortfolio,
  getCanvasSlot,
  normalizeEmail,
  normalizePortfolioUrl,
  serializePortfolio,
} from '@/lib/portfolioHelpers'

export const maxDuration = 30

export async function POST(request) {
  try {
    await connectDB()
    const identity = await resolveUserIdentity(request)
    const { user } = identity

    if (user.submittedPortfolioId) {
      const existing = await formatSubmittedPortfolio(user)
      if (existing) {
        const conflictRes = NextResponse.json(
          {
            error: '1 portfolio limit reached for this user.',
            submittedPortfolio: existing,
          },
          { status: 409 },
        )
        return attachVisitorCookie(conflictRes, identity)
      }
    }

    const body = await request.json().catch(() => ({}))
    const name =
      typeof body?.name === 'string' ? body.name.trim().slice(0, 60) : ''
    const email = normalizeEmail(body?.email)
    const social =
      typeof body?.social === 'string' ? body.social.trim().slice(0, 120) : ''
    const normalized = normalizePortfolioUrl(body?.portfolioUrl)

    if (!name || !email || !normalized) {
      const badRes = NextResponse.json(
        { error: 'Valid name, email, and portfolio URL are required.' },
        { status: 400 },
      )
      return attachVisitorCookie(badRes, identity)
    }

    const emailTaken = await Portfolio.exists({ email, isSeed: false })
    if (emailTaken) {
      const conflictRes = NextResponse.json(
        { error: 'A portfolio has already been submitted with this email.' },
        { status: 409 },
      )
      return attachVisitorCookie(conflictRes, identity)
    }

    let mediaDoc = null
    if (
      typeof body?.previewId === 'string' &&
      mongoose.isValidObjectId(body.previewId)
    ) {
      mediaDoc = await PortfolioMedia.findOne({
        _id: body.previewId,
        url: normalized.url,
        portfolioId: null,
      })
    }

    if (!mediaDoc) {
      const captured = await captureHeroScreenshot(normalized.url)
      if (!captured) {
        const unprocessable = NextResponse.json(
          {
            error:
              'Could not capture the live hero preview for this portfolio URL. Please verify the site is online.',
          },
          { status: 422 },
        )
        return attachVisitorCookie(unprocessable, identity)
      }

      mediaDoc = await PortfolioMedia.create({
        url: normalized.url,
        title: captured.title || '',
        contentType: captured.contentType,
        data: captured.buffer,
        expiresAt: null,
      })
    }

    const totalCount = await Portfolio.countDocuments()
    const slot = getCanvasSlot(totalCount)
    const imageUrl = `/api/media/${mediaDoc._id}`

    const created = await Portfolio.create({
      label: normalized.label,
      creator: name,
      email,
      url: normalized.url,
      social,
      imageUrl,
      alt: `${normalized.label} live hero preview by ${name}`,
      x: slot.x,
      y: slot.y,
      width: slot.width,
      isFeatured: totalCount === 0,
      isSeed: false,
      appreciationCount: 0,
      submittedBy: user._id,
    })

    await Promise.all([
      PortfolioMedia.findByIdAndUpdate(mediaDoc._id, {
        $set: { portfolioId: created._id, expiresAt: null },
      }),
      User.findByIdAndUpdate(user._id, {
        $set: { submittedPortfolioId: created._id, email },
      }),
    ])

    const leaderboard = await buildLeaderboard()

    const response = NextResponse.json(
      {
        portfolio: serializePortfolio(created.toObject(), []),
        submittedPortfolio: {
          id: String(created._id),
          name: created.creator,
          email: created.email,
          portfolioUrl: created.url,
          previewUrl: created.imageUrl,
          social: created.social,
          label: created.label,
          submittedAt: created.createdAt,
        },
        leaderboard,
      },
      { status: 201 },
    )

    return attachVisitorCookie(response, identity)
  } catch (err) {
    console.error('POST /api/portfolios failed:', err)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 },
    )
  }
}
