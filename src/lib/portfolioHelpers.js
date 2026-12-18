import { Portfolio } from '@/models/Portfolio'
export { CANVAS_SLOTS, getCanvasSlot } from '@/lib/canvasLayout'

export const MAX_APPRECIATIONS = 5

export function normalizeEmail(rawEmail) {
  if (typeof rawEmail !== 'string') return null
  const trimmed = rawEmail.trim().toLowerCase()
  if (!trimmed || trimmed.length > 120) return null
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return null
  return trimmed
}

export function normalizePortfolioUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return null
  const trimmed = rawUrl.trim()
  if (!trimmed) return null
  const withProtocol = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`

  try {
    const parsed = new URL(withProtocol)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null
    }
    if (!parsed.hostname.includes('.')) return null
    return {
      url: parsed.toString().replace(/\/$/, ''),
      label: parsed.hostname.replace(/^www\./i, ''),
    }
  } catch {
    return null
  }
}

export function serializeComment(comment, currentUserId, portfolioOwnerId) {
  return {
    id: String(comment._id),
    handle: comment.handle,
    text: comment.text,
    time:
      comment.timeLabel ||
      new Date(comment.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    isOwn: Boolean(
      comment.userId &&
        currentUserId &&
        String(comment.userId) === String(currentUserId),
    ),
    isAuthor: Boolean(
      comment.userId &&
        portfolioOwnerId &&
        String(comment.userId) === String(portfolioOwnerId),
    ),
  }
}

export function serializePortfolio(portfolio, comments = [], currentUserId = null) {
  return {
    id: String(portfolio._id),
    slug: portfolio.slug || null,
    label: portfolio.label,
    creator: portfolio.creator,
    url: portfolio.url,
    social: portfolio.social || '',
    src: portfolio.imageUrl,
    alt: portfolio.alt || `${portfolio.label} portfolio`,
    x: portfolio.x,
    y: portfolio.y,
    width: portfolio.width,
    isFeatured: Boolean(portfolio.isFeatured),
    isSubmittedByCurrentUser: Boolean(
      portfolio.submittedBy &&
        currentUserId &&
        String(portfolio.submittedBy) === String(currentUserId),
    ),
    baseAppreciations: portfolio.appreciationCount,
    appreciationCount: portfolio.appreciationCount,
    createdAt: portfolio.createdAt ? new Date(portfolio.createdAt).toISOString() : null,
    comments,
  }
}

export async function buildLeaderboard() {
  const top = await Portfolio.find()
    .sort({ appreciationCount: -1, createdAt: 1 })
    .limit(10)
    .lean()

  return top.map((item, idx) => ({
    id: String(item._id),
    rank: String(idx + 1).padStart(2, '0'),
    name: item.creator,
    domain: item.label,
    appreciations: item.appreciationCount,
    avatar: item.imageUrl,
  }))
}

export async function formatSubmittedPortfolio(user) {
  if (!user.submittedPortfolioId) return null
  const doc = await Portfolio.findById(user.submittedPortfolioId).lean()
  if (!doc) return null
  return {
    id: String(doc._id),
    name: doc.creator,
    email: doc.email || '',
    portfolioUrl: doc.url,
    previewUrl: doc.imageUrl,
    social: doc.social || '',
    label: doc.label,
    submittedAt: doc.createdAt,
  }
}
