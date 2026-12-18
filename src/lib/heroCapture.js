import dns from 'node:dns/promises'
import net from 'node:net'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024

function isPrivateIp(ip) {
  if (!ip || typeof ip !== 'string') return true
  const clean = ip.startsWith('::ffff:') ? ip.slice(7) : ip
  if (net.isIPv4(clean)) {
    const parts = clean.split('.').map(Number)
    if (parts[0] === 0 || parts[0] === 10 || parts[0] === 127) return true
    if (parts[0] === 169 && parts[1] === 254) return true
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true
    if (parts[0] === 192 && parts[1] === 168) return true
    return false
  }
  if (net.isIPv6(clean)) {
    const lower = clean.toLowerCase()
    return (
      lower === '::1' ||
      lower === '::' ||
      lower.startsWith('fc') ||
      lower.startsWith('fd') ||
      lower.startsWith('fe80:')
    )
  }
  return true
}

export async function assertSafePublicUrl(rawUrl) {
  const parsed = new URL(rawUrl)
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are supported.')
  }

  const host = parsed.hostname.toLowerCase()
  if (
    !host ||
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Local or private URLs cannot be previewed.')
  }

  if (net.isIP(host)) {
    if (isPrivateIp(host)) {
      throw new Error('Private IP addresses are not allowed.')
    }
    return parsed.toString()
  }

  try {
    const resolved = await dns.lookup(host, { all: true })
    if (!resolved.length || resolved.some((entry) => isPrivateIp(entry.address))) {
      throw new Error('URL resolves to a restricted network address.')
    }
  } catch (err) {
    if (err.message.includes('restricted')) throw err
    // Let downstream HTTP request confirm DNS reachability if local resolver fails
  }

  return parsed.toString()
}

async function fetchImageBuffer(imageUrl, timeoutMs = 8000, minBytes = 4096) {
  const res = await fetch(imageUrl, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': 'OutpostPreview/1.0',
      Accept: 'image/*',
    },
  })
  if (!res.ok) return null

  const contentType = (res.headers.get('content-type') || '').split(';')[0].trim()
  if (!contentType.startsWith('image/')) return null

  const arrayBuf = await res.arrayBuffer()
  const buffer = Buffer.from(arrayBuf)
  if (buffer.length < minBytes || buffer.length > MAX_IMAGE_BYTES) return null

  return { buffer, contentType }
}

async function tryMicrolink(targetUrl) {
  try {
    const endpoint =
      `https://api.microlink.io?url=${encodeURIComponent(targetUrl)}` +
      '&screenshot=true&screenshot.type=jpeg&viewport.width=1280&viewport.height=800&waitForTimeout=1800'

    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(12000),
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) return null

    const json = await res.json().catch(() => null)
    const shotUrl = json?.data?.screenshot?.url
    if (!shotUrl) return null

    const img = await fetchImageBuffer(shotUrl, 6000, 4096)
    if (!img) return null

    return {
      ...img,
      title: typeof json?.data?.title === 'string' ? json.data.title.trim() : '',
    }
  } catch {
    return null
  }
}

async function tryThumIo(targetUrl) {
  try {
    const endpoint = `https://image.thum.io/get/width/1280/crop/800/wait/3/noanimate/${targetUrl}`
    const img = await fetchImageBuffer(endpoint, 10000, 8192)
    if (!img) return null
    return { ...img, title: '' }
  } catch {
    return null
  }
}

async function tryMshots(targetUrl) {
  try {
    const endpoint = `https://s0.wp.com/mshots/v1/${encodeURIComponent(targetUrl)}?w=1280&h=800`
    const res = await fetch(endpoint, {
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    })
    if (res.status !== 200) return null
    const contentType = (res.headers.get('content-type') || '').split(';')[0].trim()
    if (!contentType.startsWith('image/')) return null
    const buffer = Buffer.from(await res.arrayBuffer())
    if (buffer.length < 12000 || buffer.length > MAX_IMAGE_BYTES) return null
    return { buffer, contentType, title: '' }
  } catch {
    return null
  }
}

async function tryOpenGraphFallback(targetUrl) {
  try {
    const res = await fetch(targetUrl, {
      signal: AbortSignal.timeout(6000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
    })
    if (!res.ok) return null
    const html = (await res.text()).slice(0, 200_000)

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    const title = titleMatch ? titleMatch[1].trim() : ''

    const ogMatch =
      html.match(
        /<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i,
      ) ||
      html.match(
        /<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i,
      )

    if (!ogMatch?.[1]) return null
    const resolvedImgUrl = new URL(ogMatch[1], targetUrl).toString()
    await assertSafePublicUrl(resolvedImgUrl)
    const img = await fetchImageBuffer(resolvedImgUrl, 6000, 2048)
    if (!img) return null
    return { ...img, title }
  } catch {
    return null
  }
}

export async function captureHeroScreenshot(rawUrl) {
  const safeUrl = await assertSafePublicUrl(rawUrl)

  const providers = [tryMicrolink, tryThumIo, tryMshots, tryOpenGraphFallback]
  for (const capture of providers) {
    const result = await capture(safeUrl)
    if (result) return result
  }

  return null
}
