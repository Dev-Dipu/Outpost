import crypto from 'node:crypto'
import { User } from '@/models/User'

export const VISITOR_COOKIE_NAME = 'outpost_vid'
const COOKIE_MAX_AGE_SEC = 365 * 24 * 60 * 60

const HANDLE_NAMES = [
  'nova',
  'kuro',
  'zeno',
  'mira',
  'kael',
  'lyra',
  'soren',
  'nyx',
  'ryo',
  'tara',
  'axel',
  'vexo',
]

const pendingLocks = new Map()

export function normalizeIp(rawIp) {
  if (!rawIp || typeof rawIp !== 'string') return ''
  let ip = rawIp.split(',')[0].trim()
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice(7)
  }
  if (ip === '::1') {
    ip = '127.0.0.1'
  }
  return ip
}

function getClientIp(request) {
  const vercelForwarded = request.headers.get('x-vercel-forwarded-for')
  if (vercelForwarded) return normalizeIp(vercelForwarded)

  const realIp = request.headers.get('x-real-ip')
  if (realIp) return normalizeIp(realIp)

  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return normalizeIp(forwarded)

  return ''
}

function sanitizeId(value, maxLen = 128) {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  if (!trimmed || trimmed.length > maxLen) return ''
  return trimmed
}

function generateVisitorToken() {
  return crypto.randomBytes(24).toString('hex')
}

function generateCandidateHandle() {
  const name = HANDLE_NAMES[Math.floor(Math.random() * HANDLE_NAMES.length)]
  const suffix = Math.floor(100 + Math.random() * 900)
  return `@${name}${suffix}`
}

async function createUniqueUser(signals, visitorToken) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const handle =
      attempt < 5
        ? generateCandidateHandle()
        : `@user_${crypto.randomBytes(3).toString('hex')}`

    try {
      return await User.create({
        handle,
        deviceIds: signals.deviceId ? [signals.deviceId] : [],
        fingerprints: signals.fingerprint ? [signals.fingerprint] : [],
        knownIps: signals.ip ? [signals.ip] : [],
        visitorTokens: [visitorToken],
        lastIp: signals.ip,
        lastDeviceId: signals.deviceId,
        lastFingerprint: signals.fingerprint,
        lastUserAgent: signals.userAgent,
        lastSeenAt: new Date(),
      })
    } catch (err) {
      if (err?.code === 11000) continue
      throw err
    }
  }
  throw new Error('Failed to generate a unique user handle')
}

async function findOrCreateUser(signals) {
  const matchByIp = process.env.IDENTITY_MATCH_IP !== 'false'

  let user = null
  let matchReason = 'new'

  if (signals.cookieToken) {
    user = await User.findOne({ visitorTokens: signals.cookieToken })
    if (user) matchReason = 'cookie'
  }

  if (!user && signals.deviceId) {
    user = await User.findOne({ deviceIds: signals.deviceId })
    if (user) matchReason = 'deviceId'
  }

  if (!user && signals.fingerprint) {
    user = await User.findOne({ fingerprints: signals.fingerprint })
    if (user) matchReason = 'fingerprint'
  }

  if (!user && matchByIp && signals.ip) {
    user = await User.findOne({ knownIps: signals.ip })
    if (user) matchReason = 'ip'
  }

  if (!user) {
    const visitorToken = signals.cookieToken || generateVisitorToken()
    user = await createUniqueUser(signals, visitorToken)
    return { user, matchReason: 'new', visitorToken }
  }

  const addToSet = {}
  if (signals.deviceId && !user.deviceIds.includes(signals.deviceId)) {
    addToSet.deviceIds = signals.deviceId
  }
  if (signals.fingerprint && !user.fingerprints.includes(signals.fingerprint)) {
    addToSet.fingerprints = signals.fingerprint
  }
  if (signals.ip && !user.knownIps.includes(signals.ip)) {
    addToSet.knownIps = signals.ip
  }

  let visitorToken = signals.cookieToken
  if (!visitorToken || !user.visitorTokens.includes(visitorToken)) {
    visitorToken = generateVisitorToken()
    addToSet.visitorTokens = visitorToken
  }

  const updateOps = {
    $set: {
      lastIp: signals.ip || user.lastIp,
      lastDeviceId: signals.deviceId || user.lastDeviceId,
      lastFingerprint: signals.fingerprint || user.lastFingerprint,
      lastUserAgent: signals.userAgent || user.lastUserAgent,
      lastSeenAt: new Date(),
    },
  }

  if (Object.keys(addToSet).length > 0) {
    updateOps.$addToSet = addToSet
  }

  const updated = await User.findByIdAndUpdate(user._id, updateOps, {
    returnDocument: 'after',
  })

  return {
    user: updated || user,
    matchReason,
    visitorToken,
  }
}

export async function resolveUserIdentity(request) {
  const cookieToken = sanitizeId(
    request.cookies?.get?.(VISITOR_COOKIE_NAME)?.value,
    128,
  )

  const signals = {
    cookieToken,
    deviceId: sanitizeId(request.headers.get('x-device-id'), 128),
    fingerprint: sanitizeId(request.headers.get('x-device-fp'), 128),
    ip: getClientIp(request),
    userAgent: sanitizeId(request.headers.get('user-agent'), 512),
  }

  const lockKey =
    signals.cookieToken ||
    signals.deviceId ||
    signals.fingerprint ||
    signals.ip ||
    'anon'

  let promise = pendingLocks.get(lockKey)
  if (!promise) {
    promise = findOrCreateUser(signals).finally(() => {
      pendingLocks.delete(lockKey)
    })
    pendingLocks.set(lockKey, promise)
  }

  const { user, matchReason, visitorToken } = await promise
  const shouldSetCookie = Boolean(visitorToken && cookieToken !== visitorToken)

  return {
    user,
    matchReason,
    visitorToken,
    shouldSetCookie,
  }
}

export function attachVisitorCookie(response, identityResult) {
  if (!identityResult?.shouldSetCookie) return response
  response.cookies.set(VISITOR_COOKIE_NAME, identityResult.visitorToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: COOKIE_MAX_AGE_SEC,
    path: '/',
  })
  return response
}
