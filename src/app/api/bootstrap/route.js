import { NextResponse } from 'next/server'
import { connectDB, getDbErrorDetails } from '@/lib/db'
import { attachVisitorCookie, resolveUserIdentity } from '@/lib/identity'
import { Portfolio } from '@/models/Portfolio'
import { Comment } from '@/models/Comment'
import { assignRankedLayout } from '@/lib/canvasLayout'
import {
  MAX_APPRECIATIONS,
  buildLeaderboard,
  formatSubmittedPortfolio,
  serializeComment,
  serializePortfolio,
} from '@/lib/portfolioHelpers'

export async function GET(request) {
  try {
    await connectDB()

    const identity = await resolveUserIdentity(request)
    const { user, matchReason } = identity

    const [portfolioDocs, commentDocs, leaderboard, submittedPortfolio] =
      await Promise.all([
        Portfolio.find().sort({ appreciationCount: -1, createdAt: 1 }).lean(),
        Comment.find().sort({ createdAt: -1 }).lean(),
        buildLeaderboard(),
        formatSubmittedPortfolio(user),
      ])

    const commentsByPortfolio = new Map()
    for (const c of commentDocs) {
      const pid = String(c.portfolioId)
      if (!commentsByPortfolio.has(pid)) {
        commentsByPortfolio.set(pid, [])
      }
      commentsByPortfolio.get(pid).push(serializeComment(c, user._id))
    }

    const portfolios = assignRankedLayout(
      portfolioDocs.map((p) =>
        serializePortfolio(p, commentsByPortfolio.get(String(p._id)) || []),
      ),
    )

    const response = NextResponse.json({
      user: {
        id: String(user._id),
        handle: user.handle,
        matchReason,
        appreciatedPortfolioIds: user.appreciatedPortfolioIds.map(String),
        maxAppreciations: MAX_APPRECIATIONS,
        submittedPortfolio,
      },
      portfolios,
      leaderboard,
    })

    return attachVisitorCookie(response, identity)
  } catch (err) {
    const dbErr = getDbErrorDetails(err)
    console.warn('GET /api/bootstrap failed:', err?.message || err)
    return NextResponse.json(
      { error: dbErr.message },
      { status: dbErr.status },
    )
  }
}
