import { Portfolio } from '@/models/Portfolio'

export const MAX_APPRECIATIONS = 5

export const CANVAS_SLOTS = [
  { x: 720, y: 255, width: 320 },
  { x: 292, y: 320, width: 256 },
  { x: 1185, y: 42, width: 270 },
  { x: 795, y: 640, width: 300 },
  { x: 60, y: 112, width: 225 },
  { x: 1275, y: 348, width: 228 },
  { x: 365, y: 635, width: 226 },
  { x: 645, y: 42, width: 205 },
  { x: 1180, y: 725, width: 248 },
  { x: 88, y: 760, width: 232 },
  { x: 360, y: 48, width: 175 },
  { x: 1495, y: 155, width: 145 },
  { x: 56, y: 395, width: 168 },
  { x: 1480, y: 550, width: 165 },
  { x: 515, y: 842, width: 170 },
  { x: 1475, y: 835, width: 165 },
]

export function getCanvasSlot(index) {
  const slot = CANVAS_SLOTS[index % CANVAS_SLOTS.length]
  const cycle = Math.floor(index / CANVAS_SLOTS.length)
  if (cycle === 0) return slot
  const jitterX = ((cycle * 47) % 80) - 40
  const jitterY = ((cycle * 61) % 70) - 35
  return {
    x: Math.max(40, Math.min(1420, slot.x + jitterX)),
    y: Math.max(40, Math.min(840, slot.y + jitterY)),
    width: slot.width,
  }
}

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
    email: doc.email || '',
    portfolioUrl: doc.url,
    previewUrl: doc.imageUrl,
    social: doc.social || '',
    label: doc.label,
    submittedAt: doc.createdAt,
  }
}
