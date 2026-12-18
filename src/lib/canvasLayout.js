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

/**
 * Ranks portfolios by appreciation count (ties broken by earliest submission)
 * and places the #1 portfolio in the center spotlight slot with isFeatured=true.
 */
export function assignRankedLayout(portfolios = []) {
  if (!Array.isArray(portfolios) || portfolios.length === 0) return []

  const sorted = [...portfolios].sort((a, b) => {
    const countDiff = (b.appreciationCount || 0) - (a.appreciationCount || 0)
    if (countDiff !== 0) return countDiff
    const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0
    const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0
    return timeA - timeB
  })

  return sorted.map((item, rankIndex) => {
    const slot = getCanvasSlot(rankIndex)
    return {
      ...item,
      x: slot.x,
      y: slot.y,
      width: slot.width,
      isFeatured: rankIndex === 0,
    }
  })
}
