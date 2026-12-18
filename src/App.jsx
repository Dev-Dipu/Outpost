import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flame, Plus } from '@phosphor-icons/react'
import { LeaderboardPanel } from './components/LeaderboardPanel.jsx'
import { SubmitPortfolioPanel } from './components/SubmitPortfolioPanel.jsx'
import { PortfolioDetailPanel } from './components/PortfolioDetailPanel.jsx'
import {
  ALL_PORTFOLIOS,
  FEATURED_CARD,
  PORTFOLIO_CARDS,
} from './data/portfolios.js'
import bgTexture from '../assets/Img/background-black.png'

const TILE_W = 1680
const TILE_H = 1040
const TILE_OFFSETS = [0, 1, 2]
const MAX_APPRECIATIONS = 5
const STORAGE_KEY = 'outpost_appreciated_ids'

function wrapCoord(value, size) {
  return (((value % size) + size) % size) - size
}

function loadAppreciatedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.slice(0, MAX_APPRECIATIONS) : []
  } catch {
    return []
  }
}

function CanvasTile({
  tileX,
  tileY,
  onSelectPortfolio,
  featuredAppreciations,
  featuredLatestComment,
}) {
  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: TILE_W,
        height: TILE_H,
        transform: `translate3d(${tileX * TILE_W}px, ${tileY * TILE_H}px, 0)`,
      }}
    >
      {/* Featured Card */}
      <section
        onClick={() => onSelectPortfolio(FEATURED_CARD.id)}
        className="absolute z-20 cursor-pointer"
        style={{
          left: FEATURED_CARD.x,
          top: FEATURED_CARD.y,
          width: FEATURED_CARD.width,
        }}
      >
        <div className="mb-2 flex items-center gap-1.5">
          <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FFFFFF] px-3 py-1 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#000000]">
            {FEATURED_CARD.label}
          </span>
          <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#FF4124] px-2.5 py-1 text-[11px] font-medium leading-none text-[#FFFFFF]">
            <Flame size={12} weight="regular" aria-hidden="true" />
            <span>x {featuredAppreciations}</span>
          </span>
          <span className="min-w-0 truncate text-[11px] font-normal text-[#FFFFFF]/80">
            {featuredLatestComment}
          </span>
        </div>

        <div className="overflow-hidden rounded-[6px] border-[4px] border-[#000000] bg-[#000000] outline-[1.5px] outline-[#FFFFFF]/20">
          <img
            src={FEATURED_CARD.src}
            alt={FEATURED_CARD.alt}
            draggable={false}
            className="block aspect-[16/10] w-full rounded-[2px] object-cover"
          />
        </div>
      </section>

      {/* Scattered Portfolio Cards */}
      {PORTFOLIO_CARDS.map((card) => (
        <article
          key={`${tileX}-${tileY}-${card.id}`}
          onClick={() => onSelectPortfolio(card.id)}
          className="absolute z-10 cursor-pointer"
          style={{
            left: card.x,
            top: card.y,
            width: card.width,
          }}
        >
          <p className="mb-1 text-[11px] font-normal leading-none tracking-[-0.01em] text-[#FFFFFF]/85">
            {card.label}
          </p>
          <div className="overflow-hidden rounded-[6px] border-[4px] border-[#000000] bg-[#000000] outline-[1.5px] outline-[#FFFFFF]/20">
            <img
              src={card.src}
              alt={card.alt}
              draggable={false}
              className="block aspect-[16/10] w-full rounded-[2px] object-cover"
            />
          </div>
        </article>
      ))}
    </div>
  )
}

function App() {
  const viewportRef = useRef(null)
  const stageRef = useRef(null)
  const dragMovedRef = useRef(false)
  const [isDragging, setIsDragging] = useState(false)
  const [activePanel, setActivePanel] = useState(null)
  const [selectedPortfolioId, setSelectedPortfolioId] = useState(FEATURED_CARD.id)
  const [appreciatedIds, setAppreciatedIds] = useState(loadAppreciatedIds)
  const [commentsByPortfolio, setCommentsByPortfolio] = useState(() => {
    const initial = {}
    for (const item of ALL_PORTFOLIOS) {
      initial[item.id] = item.comments
    }
    return initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appreciatedIds))
    } catch {
      // Ignore storage write errors in restricted environments
    }
  }, [appreciatedIds])

  useEffect(() => {
    const viewport = viewportRef.current
    const stage = stageRef.current
    if (!viewport || !stage) return

    const initialX = (window.innerWidth - TILE_W) / 2
    const initialY = (window.innerHeight - TILE_H) / 2

    const state = {
      targetX: initialX,
      targetY: initialY,
      currentX: initialX,
      currentY: initialY,
      vx: 0,
      vy: 0,
      dragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
    }

    const setStagePosition = () => {
      const wrappedX = wrapCoord(state.currentX, TILE_W)
      const wrappedY = wrapCoord(state.currentY, TILE_H)
      stage.style.transform = `translate3d(${wrappedX}px, ${wrappedY}px, 0)`
    }

    setStagePosition()

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      state.dragging = true
      state.pointerId = e.pointerId
      state.startX = e.clientX
      state.startY = e.clientY
      state.lastX = e.clientX
      state.lastY = e.clientY
      state.vx = 0
      state.vy = 0
      dragMovedRef.current = false
      setIsDragging(true)
    }

    const onPointerMove = (e) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return
      const dx = e.clientX - state.lastX
      const dy = e.clientY - state.lastY
      state.lastX = e.clientX
      state.lastY = e.clientY

      if (
        !dragMovedRef.current &&
        Math.hypot(e.clientX - state.startX, e.clientY - state.startY) > 6
      ) {
        dragMovedRef.current = true
      }

      state.targetX += dx
      state.targetY += dy
      state.vx = dx
      state.vy = dy
    }

    const endDrag = (e) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return
      state.dragging = false
      setIsDragging(false)
      state.targetX += state.vx * 8
      state.targetY += state.vy * 8
      state.vx = 0
      state.vy = 0
    }

    const onWheel = (e) => {
      e.preventDefault()
      state.targetX -= e.deltaX
      state.targetY -= e.deltaY
    }

    const tick = (_time, deltaTime) => {
      const dt = Math.min(deltaTime / 1000, 0.05)
      const ease = 1 - Math.exp(-10 * dt)

      state.currentX += (state.targetX - state.currentX) * ease
      state.currentY += (state.targetY - state.currentY) * ease

      setStagePosition()
    }

    gsap.ticker.add(tick)
    viewport.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    viewport.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      gsap.ticker.remove(tick)
      viewport.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      viewport.removeEventListener('wheel', onWheel)
    }
  }, [])

  const handleSelectPortfolio = (portfolioId) => {
    if (dragMovedRef.current) return
    setSelectedPortfolioId(portfolioId)
    setActivePanel('detail')
  }

  const handleAppreciate = (portfolioId) => {
    setAppreciatedIds((prev) => {
      if (prev.includes(portfolioId)) {
        return prev.filter((id) => id !== portfolioId)
      }
      if (prev.length >= MAX_APPRECIATIONS) {
        return prev
      }
      return [...prev, portfolioId]
    })
  }

  const handleAddComment = (portfolioId, newComment) => {
    setCommentsByPortfolio((prev) => ({
      ...prev,
      [portfolioId]: [newComment, ...(prev[portfolioId] || [])],
    }))
  }

  const selectedPortfolio = useMemo(
    () =>
      ALL_PORTFOLIOS.find((item) => item.id === selectedPortfolioId) ||
      FEATURED_CARD,
    [selectedPortfolioId],
  )

  const featuredAppreciations =
    FEATURED_CARD.baseAppreciations +
    (appreciatedIds.includes(FEATURED_CARD.id) ? 1 : 0)

  const featuredComments = commentsByPortfolio[FEATURED_CARD.id] || []
  const featuredLatestComment = featuredComments[0]
    ? `${featuredComments[0].handle} ${featuredComments[0].text}`
    : '@xzy1 insane work, love...'

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#000000] text-[#FFFFFF] font-sans">
      {/* Top Navigation Pill */}
      <header className="fixed top-4 left-1/2 z-50 -translate-x-1/2 cursor-default">
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1.5 rounded-full border border-white/10 bg-[#000000]/95 p-1.5"
        >
          <button
            type="button"
            onClick={() =>
              setActivePanel((prev) =>
                prev === 'leaderboard' ? null : 'leaderboard',
              )
            }
            aria-expanded={activePanel === 'leaderboard'}
            className="cursor-pointer whitespace-nowrap rounded-full bg-white/[0.06] px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[#FFFFFF] sm:px-5 sm:text-[14px]"
          >
            Leaderboard
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePanel((prev) => (prev === 'submit' ? null : 'submit'))
            }
            aria-expanded={activePanel === 'submit'}
            className="flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[#FFFFFF] px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[#000000] sm:px-5 sm:text-[14px]"
          >
            <span>Submit Portfolio</span>
            <Plus size={14} weight="regular" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedPortfolioId(FEATURED_CARD.id)
              setActivePanel('detail')
            }}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF4124] px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[#FFFFFF] sm:px-5 sm:text-[14px]"
          >
            <span>#1</span>
            <span className="inline-block h-1 w-1 bg-[#FFFFFF]" />
            <span>kreo1st.app</span>
          </button>
        </nav>
      </header>

      {/* Infinite 3x3 Tiled Canvas Viewport */}
      <div
        ref={viewportRef}
        className={`relative h-full w-full overflow-hidden select-none touch-none ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {/* Background texture over #000000 */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-25 mix-blend-screen"
          style={{ backgroundImage: `url(${bgTexture})` }}
        />

        <main
          ref={stageRef}
          className="relative z-10 will-change-transform"
          style={{
            width: TILE_W * 3,
            height: TILE_H * 3,
          }}
        >
          {TILE_OFFSETS.map((ty) =>
            TILE_OFFSETS.map((tx) => (
              <CanvasTile
                key={`${tx}-${ty}`}
                tileX={tx}
                tileY={ty}
                onSelectPortfolio={handleSelectPortfolio}
                featuredAppreciations={featuredAppreciations}
                featuredLatestComment={featuredLatestComment}
              />
            )),
          )}
        </main>
      </div>

      {/* Leaderboard Side Panel */}
      <LeaderboardPanel
        isOpen={activePanel === 'leaderboard'}
        onClose={() => setActivePanel(null)}
      />

      {/* Submit Portfolio Side Panel */}
      <SubmitPortfolioPanel
        isOpen={activePanel === 'submit'}
        onClose={() => setActivePanel(null)}
      />

      {/* Portfolio Detail Side Panel */}
      <PortfolioDetailPanel
        portfolio={selectedPortfolio}
        isOpen={activePanel === 'detail'}
        onClose={() => setActivePanel(null)}
        appreciatedIds={appreciatedIds}
        onAppreciate={handleAppreciate}
        comments={commentsByPortfolio[selectedPortfolio.id] || []}
        onAddComment={handleAddComment}
      />
    </div>
  )
}

export default App
