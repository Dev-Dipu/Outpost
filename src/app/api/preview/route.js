import { NextResponse } from 'next/server'
import { connectDB, getDbErrorDetails } from '@/lib/db'
import { captureHeroScreenshot } from '@/lib/heroCapture'
import { normalizePortfolioUrl } from '@/lib/portfolioHelpers'
import { PortfolioMedia } from '@/models/PortfolioMedia'

export const maxDuration = 30

export async function POST(request) {
  try {
    await connectDB()
    const body = await request.json().catch(() => ({}))
    const normalized = normalizePortfolioUrl(body?.portfolioUrl)

    if (!normalized) {
      return NextResponse.json(
        { error: 'Please enter a valid live portfolio URL.' },
        { status: 400 },
      )
    }

    const existingDraft = await PortfolioMedia.findOne({
      url: normalized.url,
      expiresAt: { $gt: new Date() },
    })
      .select('_id title')
      .lean()

    if (existingDraft) {
      return NextResponse.json({
        previewId: String(existingDraft._id),
        previewUrl: `/api/media/${existingDraft._id}`,
        fallback: false,
        domain: normalized.label,
        title: existingDraft.title || '',
      })
    }

    const captured = await captureHeroScreenshot(normalized.url)
    if (!captured?.buffer) {
      return NextResponse.json({
        previewId: null,
        previewUrl: '',
        fallback: true,
        domain: normalized.label,
        title: captured?.title || '',
      })
    }

    const expiresAt = new Date(Date.now() + 60 * 60 * 1000)
    const draft = await PortfolioMedia.create({
      url: normalized.url,
      title: captured.title || '',
      contentType: captured.contentType,
      data: captured.buffer,
      expiresAt,
    })

    return NextResponse.json({
      previewId: String(draft._id),
      previewUrl: `/api/media/${draft._id}`,
      fallback: false,
      domain: normalized.label,
      title: draft.title || '',
    })
  } catch (err) {
    console.warn('POST /api/preview failed:', err?.message || err)
    const dbErr = getDbErrorDetails(err)
    if (dbErr.isDbError) {
      return NextResponse.json({ error: dbErr.message }, { status: dbErr.status })
    }
    const message =
      err?.message && /http|private|local|restricted/i.test(err.message)
        ? err.message
        : 'Could not load a live preview for this URL.'
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
