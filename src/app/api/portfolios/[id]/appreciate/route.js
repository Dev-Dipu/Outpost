import { NextResponse } from 'next/server'
import mongoose from 'mongoose'
import { connectDB, getDbErrorDetails } from '@/lib/db'
import { attachVisitorCookie, resolveUserIdentity } from '@/lib/identity'
import { Portfolio } from '@/models/Portfolio'
import { User } from '@/models/User'
import { MAX_APPRECIATIONS, buildLeaderboard } from '@/lib/portfolioHelpers'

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

    const portfolio = await Portfolio.findById(id)
    if (!portfolio) {
      const res = NextResponse.json(
        { error: 'Portfolio not found.' },
        { status: 404 },
      )
      return attachVisitorCookie(res, identity)
    }

    const alreadyAppreciated = user.appreciatedPortfolioIds.some(
      (pid) => String(pid) === id,
    )

    let updatedUser
    let updatedPortfolio

    if (alreadyAppreciated) {
      updatedUser = await User.findByIdAndUpdate(
        user._id,
        { $pull: { appreciatedPortfolioIds: portfolio._id } },
        { returnDocument: 'after' },
      )
      updatedPortfolio = await Portfolio.findOneAndUpdate(
        { _id: portfolio._id, appreciationCount: { $gt: 0 } },
        { $inc: { appreciationCount: -1 } },
        { returnDocument: 'after' },
      )
      if (!updatedPortfolio) {
        updatedPortfolio = portfolio
      }
    } else {
      if (user.appreciatedPortfolioIds.length >= MAX_APPRECIATIONS) {
        const res = NextResponse.json(
          { error: `Limit of ${MAX_APPRECIATIONS} appreciations reached.` },
          { status: 400 },
        )
        return attachVisitorCookie(res, identity)
      }

      updatedUser = await User.findByIdAndUpdate(
        user._id,
        { $addToSet: { appreciatedPortfolioIds: portfolio._id } },
        { returnDocument: 'after' },
      )
      updatedPortfolio = await Portfolio.findByIdAndUpdate(
        portfolio._id,
        { $inc: { appreciationCount: 1 } },
        { returnDocument: 'after' },
      )
    }

    const leaderboard = await buildLeaderboard()

    const response = NextResponse.json({
      portfolioId: String(portfolio._id),
      appreciationCount: updatedPortfolio.appreciationCount,
      appreciatedPortfolioIds: updatedUser.appreciatedPortfolioIds.map(String),
      leaderboard,
    })

    return attachVisitorCookie(response, identity)
  } catch (err) {
    const dbErr = getDbErrorDetails(err)
    console.warn('POST /api/portfolios/[id]/appreciate failed:', err?.message || err)
    return NextResponse.json(
      { error: dbErr.message },
      { status: dbErr.status },
    )
  }
}
