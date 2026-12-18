'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Flame, Plus } from '@phosphor-icons/react'
import { LeaderboardPanel } from '@/components/LeaderboardPanel'
import { SubmitPortfolioPanel } from '@/components/SubmitPortfolioPanel'
import { PortfolioDetailPanel } from '@/components/PortfolioDetailPanel'
import { apiFetch } from '@/lib/clientIdentity'

const TILE_W = 1680
const TILE_H = 1040
const TILE_OFFSETS = [0, 1, 2]
const MAX_APPRECIATIONS = 5

function wrapCoord(value, size) {
  return (((value % size) + size) % size) - size
}

function CanvasTile({
  tileX,
  tileY,
  featuredCard,
  otherCards,
  onSelectPortfolio,
}) {
  const featuredLatestComment = featuredCard?.comments?.[0]
    ? `${featuredCard.comments[0].handle} ${featuredCard.comments[0].text}`
    : ''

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
      {featuredCard && (
        <section
          onClick={() => onSelectPortfolio(featuredCard.id)}
          className="absolute z-20 cursor-pointer"
          style={{
            left: featuredCard.x,
            top: featuredCard.y,
            width: featuredCard.width,
          }}
        >
          <div className="mb-2 flex items-center gap-1.5">
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FFFFFF] px-3 py-1 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#000000]">
              {featuredCard.label}
            </span>
            <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#FF4124] px-2.5 py-1 text-[11px] font-medium leading-none text-[#FFFFFF]">
              <Flame size={12} weight="regular" aria-hidden="true" />
              <span>x {featuredCard.appreciationCount}</span>
            </span>
            {featuredLatestComment && (
              <span className="min-w-0 truncate text-[11px] font-normal text-[#FFFFFF]/80">
                {featuredLatestComment}
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-[6px] border-[4px] border-[#000000] bg-[#000000] outline-[1.5px] outline-[#FFFFFF]/20">
            <img
              src={featuredCard.src}
              alt={featuredCard.alt}
              draggable={false}
              className="block aspect-[16/10] w-full rounded-[2px] object-cover"
            />
          </div>
        </section>
      )}

      {/* Scattered Portfolio Cards */}
      {otherCards.map((card) => (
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

export function OutpostCanvas() {
  const viewportRef = useRef(null)
  const stageRef = useRef(null)
  const dragMovedRef = useRef(false)
  const [isDragging, setIsDragging] = useState(false)
  const [activePanel, setActivePanel] = useState(null)

  const [portfolios, setPortfolios] = useState([])
  const [leaderboard, setLeaderboard] = useState([])
  const [currentUser, setCurrentUser] = useState({
    id: null,
    handle: '@guest',
    appreciatedPortfolioIds: [],
    maxAppreciations: MAX_APPRECIATIONS,
    submittedPortfolio: null,
  })
  const [selectedPortfolioId, setSelectedPortfolioId] = useState(null)
  const [isAppreciating, setIsAppreciating] = useState(false)
  const [isCommenting, setIsCommenting] = useState(false)
  const [detailError, setDetailError] = useState('')

  useEffect(() => {
    let active = true

    apiFetch('/api/bootstrap')
      .then((data) => {
        if (!active) return
        setPortfolios(data.portfolios || [])
        setLeaderboard(data.leaderboard || [])
        if (data.user) {
          setCurrentUser(data.user)
        }
        if (data.portfolios?.length) {
          const featured =
            data.portfolios.find((p) => p.isFeatured) || data.portfolios[0]
          setSelectedPortfolioId((prev) => prev || featured.id)
        }
      })
      .catch((err) => {
        console.error('Failed to load Outpost data:', err)
      })

    return () => {
      active = false
    }
  }, [])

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
    setDetailError('')
    setSelectedPortfolioId(portfolioId)
    setActivePanel('detail')
  }

  const handleAppreciate = async (portfolioId) => {
    if (isAppreciating) return
    setIsAppreciating(true)
    setDetailError('')
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}/appreciate`, {
        method: 'POST',
      })
      setCurrentUser((prev) => ({
        ...prev,
        appreciatedPortfolioIds: res.appreciatedPortfolioIds,
      }))
      setPortfolios((prev) =>
        prev.map((item) =>
          item.id === portfolioId
            ? { ...item, appreciationCount: res.appreciationCount }
            : item,
        ),
      )
      if (res.leaderboard) {
        setLeaderboard(res.leaderboard)
      }
    } catch (err) {
      setDetailError(err.message || 'Could not update appreciation.')
    } finally {
      setIsAppreciating(false)
    }
  }

  const handleAddComment = async (portfolioId, text) => {
    if (isCommenting) return false
    setIsCommenting(true)
    setDetailError('')
    try {
      const res = await apiFetch(`/api/portfolios/${portfolioId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      })
      setPortfolios((prev) =>
        prev.map((item) =>
          item.id === portfolioId
            ? { ...item, comments: [res.comment, ...(item.comments || [])] }
            : item,
        ),
      )
      return true
    } catch (err) {
      setDetailError(err.message || 'Could not post comment.')
      return false
    } finally {
      setIsCommenting(false)
    }
  }

  const handleSubmitPortfolio = async (payload) => {
    try {
      const res = await apiFetch('/api/portfolios', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setPortfolios((prev) => [...prev, res.portfolio])
      setCurrentUser((prev) => ({
        ...prev,
        submittedPortfolio: res.submittedPortfolio,
      }))
      if (res.leaderboard) {
        setLeaderboard(res.leaderboard)
      }
      return res
    } catch (err) {
      if (err.status === 409 && err.data?.submittedPortfolio) {
        setCurrentUser((prev) => ({
          ...prev,
          submittedPortfolio: err.data.submittedPortfolio,
        }))
      }
      throw err
    }
  }

  const featuredCard = useMemo(
    () => portfolios.find((p) => p.isFeatured) || portfolios[0] || null,
    [portfolios],
  )

  const otherCards = useMemo(
    () =>
      featuredCard
        ? portfolios.filter((p) => p.id !== featuredCard.id)
        : portfolios,
    [portfolios, featuredCard],
  )

  const topRanked = useMemo(() => {
    if (leaderboard[0]) {
      return portfolios.find((p) => p.id === leaderboard[0].id) || featuredCard
    }
    return featuredCard
  }, [leaderboard, portfolios, featuredCard])

  const selectedPortfolio = useMemo(
    () =>
      portfolios.find((item) => item.id === selectedPortfolioId) ||
      featuredCard ||
      null,
    [portfolios, selectedPortfolioId, featuredCard],
  )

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

          {topRanked && (
            <button
              type="button"
              onClick={() => {
                setDetailError('')
                setSelectedPortfolioId(topRanked.id)
                setActivePanel('detail')
              }}
              className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF4124] px-4 py-2 text-[13px] font-medium tracking-[-0.01em] text-[#FFFFFF] sm:px-5 sm:text-[14px]"
            >
              <span>#1</span>
              <span className="inline-block h-1 w-1 bg-[#FFFFFF]" />
              <span>{topRanked.label}</span>
            </button>
          )}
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
          style={{ backgroundImage: 'url(/media/background-black.png)' }}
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
                featuredCard={featuredCard}
                otherCards={otherCards}
                onSelectPortfolio={handleSelectPortfolio}
              />
            )),
          )}
        </main>
      </div>

      {/* Leaderboard Side Panel */}
      <LeaderboardPanel
        isOpen={activePanel === 'leaderboard'}
        onClose={() => setActivePanel(null)}
        entries={leaderboard}
      />

      {/* Submit Portfolio Side Panel */}
      <SubmitPortfolioPanel
        isOpen={activePanel === 'submit'}
        onClose={() => setActivePanel(null)}
        submittedData={currentUser.submittedPortfolio}
        onSubmitPortfolio={handleSubmitPortfolio}
      />

      {/* Portfolio Detail Side Panel */}
      <PortfolioDetailPanel
        portfolio={selectedPortfolio}
        isOpen={activePanel === 'detail'}
        onClose={() => setActivePanel(null)}
        appreciatedIds={currentUser.appreciatedPortfolioIds || []}
        onAppreciate={handleAppreciate}
        comments={selectedPortfolio?.comments || []}
        onAddComment={handleAddComment}
        userHandle={currentUser.handle}
        maxAppreciations={currentUser.maxAppreciations || MAX_APPRECIATIONS}
        isAppreciating={isAppreciating}
        isCommenting={isCommenting}
        actionError={detailError}
      />
    </div>
  )
}
