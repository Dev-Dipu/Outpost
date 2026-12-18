import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/db'
import { attachVisitorCookie, resolveUserIdentity } from '@/lib/identity'
import { Portfolio } from '@/models/Portfolio'
import { User } from '@/models/User'
import {
  DEFAULT_PREVIEW_IMAGES,
  NEW_PORTFOLIO_SLOTS,
  buildLeaderboard,
  formatSubmittedPortfolio,
  normalizePortfolioUrl,
  serializePortfolio,
} from '@/lib/portfolioHelpers'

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
    const social =
      typeof body?.social === 'string' ? body.social.trim().slice(0, 120) : ''
    const normalized = normalizePortfolioUrl(body?.portfolioUrl)

    if (!name || !normalized) {
      const badRes = NextResponse.json(
        { error: 'Valid creator name and portfolio URL are required.' },
        { status: 400 },
      )
      return attachVisitorCookie(badRes, identity)
    }

    const totalCount = await Portfolio.countDocuments()
    const slot = NEW_PORTFOLIO_SLOTS[totalCount % NEW_PORTFOLIO_SLOTS.length]
    const jitterX = ((totalCount * 37) % 90) - 45
    const jitterY = ((totalCount * 53) % 70) - 35
    const imageUrl =
      DEFAULT_PREVIEW_IMAGES[totalCount % DEFAULT_PREVIEW_IMAGES.length]

    const created = await Portfolio.create({
      label: normalized.label,
      creator: name,
      url: normalized.url,
      social,
      imageUrl,
      alt: `${normalized.label} portfolio by ${name}`,
      x: Math.max(40, Math.min(1380, slot.x + jitterX)),
      y: Math.max(40, Math.min(820, slot.y + jitterY)),
      width: slot.width,
      isFeatured: false,
      isSeed: false,
      appreciationCount: 0,
      submittedBy: user._id,
    })

    await User.findByIdAndUpdate(user._id, {
      $set: { submittedPortfolioId: created._id },
    })

    const leaderboard = await buildLeaderboard()

    const response = NextResponse.json(
      {
        portfolio: serializePortfolio(created.toObject(), []),
        submittedPortfolio: {
          id: String(created._id),
          name: created.creator,
          portfolioUrl: created.url,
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
