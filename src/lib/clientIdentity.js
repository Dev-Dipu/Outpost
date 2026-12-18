'use client'

const DEVICE_ID_KEY = 'outpost_device_id'
const IDB_NAME = 'outpost_identity_db'
const IDB_STORE = 'identity'

function generateUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`
}

function readIdbDeviceId() {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve(null)
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => {
        const db = req.result
        const tx = db.transaction(IDB_STORE, 'readonly')
        const getReq = tx.objectStore(IDB_STORE).get(DEVICE_ID_KEY)
        getReq.onsuccess = () => resolve(getReq.result || null)
        getReq.onerror = () => resolve(null)
      }
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

function writeIdbDeviceId(deviceId) {
  return new Promise((resolve) => {
    try {
      if (typeof indexedDB === 'undefined') return resolve()
      const req = indexedDB.open(IDB_NAME, 1)
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE)
        }
      }
      req.onsuccess = () => {
        const db = req.result
        const tx = db.transaction(IDB_STORE, 'readwrite')
        tx.objectStore(IDB_STORE).put(deviceId, DEVICE_ID_KEY)
        tx.oncomplete = () => resolve()
        tx.onerror = () => resolve()
      }
      req.onerror = () => resolve()
    } catch {
      resolve()
    }
  })
}

async function getOrCreateDeviceId() {
  let lsId = null
  try {
    lsId = localStorage.getItem(DEVICE_ID_KEY)
  } catch {
    // Ignore storage read errors
  }

  if (lsId) {
    void writeIdbDeviceId(lsId)
    return lsId
  }

  const idbId = await readIdbDeviceId()
  const finalId = idbId || generateUuid()

  try {
    localStorage.setItem(DEVICE_ID_KEY, finalId)
  } catch {
    // Ignore storage write errors
  }
  await writeIdbDeviceId(finalId)

  return finalId
}

function getCanvasSignature() {
  try {
    const canvas = document.createElement('canvas')
    canvas.width = 220
    canvas.height = 40
    const ctx = canvas.getContext('2d')
    if (!ctx) return 'no-canvas'
    ctx.textBaseline = 'top'
    ctx.font = '14px Arial'
    ctx.fillStyle = '#FF4124'
    ctx.fillRect(10, 4, 80, 20)
    ctx.fillStyle = '#111111'
    ctx.fillText('outpost-fp-v1', 14, 10)
    return canvas.toDataURL().slice(-64)
  } catch {
    return 'canvas-err'
  }
}

async function sha256Hex(input) {
  if (typeof crypto !== 'undefined' && crypto.subtle?.digest) {
    const data = new TextEncoder().encode(input)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
  }

  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 ^= ch
    h1 = Math.imul(h1, 0x01000193)
    h2 ^= ch
    h2 = Math.imul(h2, 0x85ebca6b)
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`
}

let cachedIdentityPromise = null

export async function getClientIdentityHeaders() {
  if (!cachedIdentityPromise) {
    cachedIdentityPromise = (async () => {
      const deviceId = await getOrCreateDeviceId()
      const rawSignals = [
        navigator.userAgent || '',
        navigator.language || '',
        (navigator.languages || []).join(','),
        navigator.platform || '',
        String(navigator.hardwareConcurrency || ''),
        String(navigator.deviceMemory || ''),
        `${window.screen?.width || 0}x${window.screen?.height || 0}x${window.screen?.colorDepth || 0}`,
        String(window.devicePixelRatio || 1),
        Intl.DateTimeFormat().resolvedOptions().timeZone || '',
        getCanvasSignature(),
      ].join('|')

      const fingerprint = await sha256Hex(rawSignals)
      return {
        'x-device-id': deviceId,
        'x-device-fp': fingerprint,
      }
    })()
  }
  return cachedIdentityPromise
}

export async function apiFetch(url, options = {}) {
  const identityHeaders = await getClientIdentityHeaders()
  const headers = {
    ...identityHeaders,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(options.headers || {}),
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}
