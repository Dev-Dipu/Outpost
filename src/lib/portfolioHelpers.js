import { Portfolio } from '@/models/Portfolio'

export const MAX_APPRECIATIONS = 5

export const DEFAULT_PREVIEW_IMAGES = [
  '/media/portfolio4.png',
  '/media/portfolio5.png',
  '/media/portfolio6.png',
  '/media/portfolio1.png',
  '/media/portfolio3.png',
]

export const NEW_PORTFOLIO_SLOTS = [
  { x: 960, y: 120, width: 220 },
  { x: 950, y: 455, width: 240 },
  { x: 640, y: 485, width: 210 },
  { x: 185, y: 585, width: 210 },
  { x: 1120, y: 540, width: 210 },
  { x: 840, y: 865, width: 220 },
]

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
    return {
      url: parsed.toString().replace(/\/$/, ''),
      label: parsed.hostname.replace(/^www\./i, ''),
    }
  } catch {
    return null
  }
}

export function serializeComment(comment, currentUserId) {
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
  }
}

export function serializePortfolio(portfolio, comments = []) {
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
    baseAppreciations: portfolio.appreciationCount,
    appreciationCount: portfolio.appreciationCount,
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
    portfolioUrl: doc.url,
    social: doc.social || '',
    label: doc.label,
    submittedAt: doc.createdAt,
  }
}
