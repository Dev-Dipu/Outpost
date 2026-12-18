import fs from 'node:fs'
import dns from 'node:dns/promises'
import net from 'node:net'
import puppeteer from 'puppeteer-core'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024

const LOCAL_BROWSER_PATHS = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]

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
  }

  return parsed.toString()
}

async function launchHeadlessBrowser() {
  const isServerless = Boolean(
    process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME,
  )

  if (!isServerless) {
    const localExec = LOCAL_BROWSER_PATHS.find((p) => fs.existsSync(p))
    if (localExec) {
      return puppeteer.launch({
        executablePath: localExec,
        headless: true,
        defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
        ],
      })
    }
  }

  const chromiumMod = await import('@sparticuz/chromium')
  const chromium = chromiumMod.default || chromiumMod
  return puppeteer.launch({
    args: chromium.args,
    defaultViewport: { width: 1280, height: 800, deviceScaleFactor: 1 },
    executablePath: await chromium.executablePath(),
    headless: true,
  })
}

async function waitForPreloaderToClear(page) {
  const maxWaitMs = 18000
  const pollIntervalMs = 350
  const startedAt = Date.now()
  let lastState = { hasBlockingOverlay: false, readyState: 'loading', textLen: 0, canvasCount: 0 }
  let stableClearChecks = 0

  // Initial brief pause so client hydration / intro overlay mounts
  await new Promise((r) => setTimeout(r, 800))

  while (Date.now() - startedAt < maxWaitMs) {
    const state = await page
      .evaluate(() => {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const area = vw * vh
        const textLen = (document.body?.innerText || '').trim().length
        const canvasCount = document.querySelectorAll('canvas').length

        let hasBlockingOverlay = false
        const all = document.querySelectorAll('div, section, aside')
        for (let i = 0; i < Math.min(all.length, 180); i++) {
          const el = all[i]
          const style = window.getComputedStyle(el)
          if (style.position !== 'fixed') continue
          if (style.display === 'none' || style.visibility === 'hidden') continue
          if (parseFloat(style.opacity) < 0.15) continue
          const z = parseInt(style.zIndex, 10)
          if (Number.isNaN(z) || z < 20) continue
          const rect = el.getBoundingClientRect()
          if (rect.width * rect.height >= area * 0.85) {
            hasBlockingOverlay = true
            break
          }
        }

        return {
          hasBlockingOverlay,
          readyState: document.readyState,
          textLen,
          canvasCount,
        }
      })
      .catch(() => ({
        hasBlockingOverlay: false,
        readyState: 'complete',
        textLen: 100,
        canvasCount: 0,
      }))

    lastState = state
    const hasContent = state.textLen >= 20 || state.canvasCount > 0
    if (state.readyState === 'complete' && !state.hasBlockingOverlay && hasContent) {
      stableClearChecks += 1
      if (stableClearChecks >= 2) break
    } else {
      stableClearChecks = 0
    }

    await new Promise((r) => setTimeout(r, pollIntervalMs))
  }

  // Wait for fonts & opacity fade transitions after preloader clears
  await page.evaluate(() => document.fonts?.ready).catch(() => {})
  await new Promise((r) => setTimeout(r, 950))
  return !lastState.hasBlockingOverlay
}

async function tryPuppeteerCapture(targetUrl) {
  let browser = null
  try {
    browser = await launchHeadlessBrowser()
    const page = await browser.newPage()
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    )

    await page
      .goto(targetUrl, {
        waitUntil: 'domcontentloaded',
        timeout: 12000,
      })
      .catch(() => null)

    const cleared = await waitForPreloaderToClear(page)
    if (!cleared) return null

    const title = await page.title().catch(() => '')
    const rawBuffer = await page.screenshot({
      type: 'jpeg',
      quality: 84,
      fullPage: false,
    })

    const buffer = Buffer.from(rawBuffer)
    if (buffer.length < 4096 || buffer.length > MAX_IMAGE_BYTES) return null

    return {
      buffer,
      contentType: 'image/jpeg',
      title: typeof title === 'string' ? title.trim() : '',
    }
  } catch (err) {
    console.warn('Puppeteer capture skipped:', err?.message || err)
    return null
  } finally {
    if (browser) {
      await Promise.race([
        browser.close().catch(() => {}),
        new Promise((r) => setTimeout(r, 1500)),
      ])
    }
  }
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

  const buffer = Buffer.from(await res.arrayBuffer())
  if (buffer.length < minBytes || buffer.length > MAX_IMAGE_BYTES) return null
  return { buffer, contentType }
}

async function tryMicrolink(targetUrl) {
  try {
    const endpoint =
      `https://api.microlink.io?url=${encodeURIComponent(targetUrl)}` +
      '&screenshot=true&screenshot.type=jpeg&viewport.width=1280&viewport.height=800&waitForTimeout=3500'

    const headers = { Accept: 'application/json' }
    if (process.env.MICROLINK_API_KEY) {
      headers['x-api-key'] = process.env.MICROLINK_API_KEY
    }

    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(12000),
      headers,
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

async function tryOpenGraphFallback(targetUrl) {
  try {
    const res = await fetch(targetUrl, {
      signal: AbortSignal.timeout(6000),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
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

    if (!ogMatch?.[1]) return { buffer: null, contentType: null, title }

    const resolvedImgUrl = new URL(ogMatch[1], targetUrl).toString()
    await assertSafePublicUrl(resolvedImgUrl)
    const img = await fetchImageBuffer(resolvedImgUrl, 6000, 2048)
    if (!img) return { buffer: null, contentType: null, title }
    return { ...img, title }
  } catch {
    return null
  }
}

export async function captureHeroScreenshot(rawUrl) {
  const safeUrl = await assertSafePublicUrl(rawUrl)

  const shot = await tryPuppeteerCapture(safeUrl)
  if (shot) return shot

  const microlinkShot = await tryMicrolink(safeUrl)
  if (microlinkShot) return microlinkShot

  const ogResult = await tryOpenGraphFallback(safeUrl)
  if (ogResult?.buffer) return ogResult

  return {
    buffer: null,
    contentType: null,
    title: ogResult?.title || '',
  }
}
