'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { Plus } from '@phosphor-icons/react'
import { LeaderboardPanel } from '@/components/LeaderboardPanel'
import { SubmitPortfolioPanel } from '@/components/SubmitPortfolioPanel'
import { PortfolioDetailPanel } from '@/components/PortfolioDetailPanel'
import { GrainyShaderBackground } from '@/components/GrainyShaderBackground'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'
import { LazyImage } from '@/components/LazyImage'
import { OpeningLoader } from '@/components/OpeningLoader'
import { AnnouncementCountdown } from '@/components/AnnouncementCountdown'
import { apiFetch } from '@/lib/clientIdentity'

const TILE_W = 1680
const TILE_H = 1040
const TILE_OFFSETS = [0, 1, 2]
const MAX_APPRECIATIONS = 5

const SKELETON_SLOTS = [
  { x: 720, y: 255, width: 340 },
  { x: 360, y: 48, width: 170 },
  { x: 645, y: 42, width: 205 },
  { x: 1185, y: 42, width: 270 },
  { x: 292, y: 320, width: 256 },
  { x: 1275, y: 348, width: 228 },
  { x: 795, y: 640, width: 308 },
]

function wrapCoord(value, size) {
  return (((value % size) + size) % size) - size
}

function getSpreadVars(card) {
  const cardCenterX = card.x + card.width / 2
  const cardCenterY = card.y + (card.width * 10) / 32
  const dx = (TILE_W * 0.5 - cardCenterX) * 0.88
  const dy = (TILE_H * 0.44 - cardCenterY) * 0.88
  return {
    '--dx': `${dx.toFixed(1)}px`,
    '--dy': `${dy.toFixed(1)}px`,
    transform:
      'translate3d(calc(var(--dx) * var(--spread, 1)), calc(var(--dy) * var(--spread, 1)), 0) scale(calc(1 - 0.34 * var(--spread, 1)))',
    opacity: 'calc(1 - var(--spread, 1) * 0.92)',
  }
}

function CanvasTile({
  tileX,
  tileY,
  featuredCard,
  otherCards,
  isLoading,
  onSelectPortfolio,
  onCardHoverChange,
}) {
  const isCenterTile = tileX === 1 && tileY === 1
  const featuredLatestComment = featuredCard?.comments?.[0]
    ? `${featuredCard.comments[0].handle} ${featuredCard.comments[0].text}`
    : ''
  const featuredSpreadStyle =
    featuredCard && isCenterTile ? getSpreadVars(featuredCard) : null

  return (
    <div
      className="absolute top-0 left-0"
      style={{
        width: TILE_W,
        height: TILE_H,
        transform: `translate3d(${tileX * TILE_W}px, ${tileY * TILE_H}px, 0)`,
        opacity: isCenterTile ? 1 : 'calc(1 - var(--spread, 1))',
      }}
    >
      {/* Initial Loading Skeletons */}
      {isLoading &&
        isCenterTile &&
        SKELETON_SLOTS.map((slot, idx) => (
          <div
            key={`skel-${idx}`}
            aria-hidden="true"
            className="absolute z-10"
            style={{ left: slot.x, top: slot.y, width: slot.width }}
          >
            <div className="mb-2 h-3 w-24 rounded-full bg-white/[0.06]" />
            <div className="shimmer-dark aspect-[16/10] w-full rounded-[6px] border-[4px] border-[#000000] outline-[1.5px] outline-[#FFFFFF]/10" />
          </div>
        ))}

      {/* Featured Card */}
      {featuredCard && (
        <section
          onClick={() => onSelectPortfolio(featuredCard.id)}
          onMouseEnter={() => onCardHoverChange(true)}
          onMouseLeave={() => onCardHoverChange(false)}
          className="group absolute z-20 cursor-pointer hover:z-30"
          style={{
            left: featuredCard.x,
            top: featuredCard.y,
            width: featuredCard.width,
            ...(featuredSpreadStyle || {}),
          }}
        >
          <div className="mb-2 flex items-center gap-1.5">
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#FFFFFF] px-3 py-1 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#000000]">
              {featuredCard.label}
            </span>
            <span className="flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#FF4124] px-2.5 py-1 text-[11px] font-medium leading-none text-[#FFFFFF]">
              <FlameEmberIcon size={12} />
              <span className="tabular-nums">x {featuredCard.appreciationCount}</span>
            </span>
            {featuredLatestComment && (
              <span className="min-w-0 truncate text-[11px] font-normal text-[#FFFFFF]/75 transition-colors duration-200 group-hover:text-[#FFFFFF]">
                {featuredLatestComment}
              </span>
            )}
          </div>

          <div className="overflow-hidden rounded-[6px] border-[4px] border-[#000000] bg-[#000000] outline-[1.5px] outline-[#FFFFFF]/20 transition-[outline-color] duration-300 ease-out group-hover:outline-[#FFFFFF]/45">
            <LazyImage
              src={featuredCard.src}
              alt={featuredCard.alt}
              priority={isCenterTile}
              fallbackLabel={featuredCard.label}
              containerClassName="aspect-[16/10] w-full rounded-[2px]"
              className="block h-full w-full object-cover scale-100 group-hover:scale-[1.025]"
            />
          </div>
        </section>
      )}

      {/* Scattered Portfolio Cards */}
      {otherCards.map((card) => {
        const latestComment = card.comments?.[0]
        const cardSpreadStyle = isCenterTile ? getSpreadVars(card) : null
        return (
          <article
            key={`${tileX}-${tileY}-${card.id}`}
            onClick={() => onSelectPortfolio(card.id)}
            onMouseEnter={() => onCardHoverChange(true)}
            onMouseLeave={() => onCardHoverChange(false)}
            className="group absolute z-10 cursor-pointer hover:z-30"
            style={{
              left: card.x,
              top: card.y,
              width: card.width,
              ...(cardSpreadStyle || {}),
            }}
          >
            <div className="mb-1 flex items-center justify-between gap-2">
              <p className="truncate text-[11px] font-normal leading-none tracking-[-0.01em] text-[#FFFFFF]/80 transition-colors duration-200 group-hover:text-[#FFFFFF]">
                {card.label}
              </p>
              <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium tabular-nums text-[#FFFFFF]/75 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <FlameEmberIcon size={10} />
                <span>{card.appreciationCount}</span>
              </span>
            </div>

            <div className="overflow-hidden rounded-[6px] border-[4px] border-[#000000] bg-[#000000] outline-[1.5px] outline-[#FFFFFF]/20 transition-[outline-color] duration-300 ease-out group-hover:outline-[#FFFFFF]/45">
              <LazyImage
                src={card.src}
                alt={card.alt}
                priority={false}
                fallbackLabel={card.label}
                containerClassName="aspect-[16/10] w-full rounded-[2px]"
                className="block h-full w-full object-cover scale-100 group-hover:scale-[1.025]"
              />
            </div>

            {latestComment && (
              <div className="pointer-events-none absolute top-full left-0 mt-1.5 flex w-fit max-w-full items-center gap-1.5 overflow-hidden rounded-full border border-white/10 bg-[#000000]/85 px-2.5 py-1 text-[10px] leading-none backdrop-blur-sm opacity-0 translate-y-1 transition-[opacity,transform] duration-250 ease-out group-hover:opacity-100 group-hover:translate-y-0">
                <span className="shrink-0 font-medium text-[#FFFFFF]/90">
                  {latestComment.handle}
                </span>
                <span className="min-w-0 truncate text-[#FFFFFF]/70">
                  {latestComment.text}
                </span>
                {card.comments.length > 1 && (
                  <span className="shrink-0 font-medium text-[#FF4124]">
                    +{card.comments.length - 1}
                  </span>
                )}
              </div>
            )}
          </article>
        )
      })}
    </div>
  )
}

export function OutpostCanvas() {
  const viewportRef = useRef(null)
  const stageRef = useRef(null)
  const dragMovedRef = useRef(false)
  const isCardHoveredRef = useRef(false)
  const activePanelRef = useRef(null)
  const introStartedRef = useRef(false)
  const burstTimerRef = useRef(null)
  const lastInteractionAtRef = useRef(0)
  const shaderInteractionRef = useRef({
    panX: 0,
    panY: 0,
    velX: 0,
    velY: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    dragging: false,
    introActive: false,
  })

  const [isDragging, setIsDragging] = useState(false)
  const [activePanel, setActivePanel] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loaderDone, setLoaderDone] = useState(false)
  const hasEntered = !isLoading && loaderDone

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
  const [bootstrapError, setBootstrapError] = useState('')
  const [appreciateBurstKey, setAppreciateBurstKey] = useState(0)

  useEffect(() => {
    activePanelRef.current = activePanel
  }, [activePanel])

  useEffect(() => {
    introStartedRef.current = hasEntered
    shaderInteractionRef.current.introActive = hasEntered
  }, [hasEntered])

  const loadBootstrap = useCallback(async (shouldApply = () => true) => {
    try {
      const data = await apiFetch('/api/bootstrap')
      if (!shouldApply()) return
      setBootstrapError('')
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
      setIsLoading(false)
    } catch (err) {
      console.warn('Failed to load Outpost data:', err?.message || err)
      if (!shouldApply()) return
      setBootstrapError(err?.message || 'Could not load Outpost data.')
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      void loadBootstrap(() => active)
    }, 0)

    return () => {
      active = false
      window.clearTimeout(timer)
      if (burstTimerRef.current) {
        window.clearTimeout(burstTimerRef.current)
      }
    }
  }, [loadBootstrap])

  const handleRetryBootstrap = () => {
    setIsLoading(true)
    setBootstrapError('')
    void loadBootstrap()
  }

  useEffect(() => {
    const viewport = viewportRef.current
    const stage = stageRef.current
    if (!viewport || !stage) return

    const isMobile = window.innerWidth < 640
    const initialX = isMobile
      ? window.innerWidth / 2 - 890
      : (window.innerWidth - TILE_W) / 2
    const initialY = isMobile
      ? window.innerHeight / 2 - 365
      : (window.innerHeight - TILE_H) / 2
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const state = {
      targetX: initialX,
      targetY: initialY,
      currentX: initialX,
      currentY: initialY,
      vx: 0,
      vy: 0,
      coastVx: 0,
      coastVy: 0,
      dragging: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastY: 0,
      lastMoveAt: 0,
      autoDriftBlend: 0,
      spread: prefersReducedMotion ? 0 : 1,
    }

    stage.style.setProperty('--spread', String(state.spread))

    const setStagePosition = () => {
      const wrappedX = wrapCoord(state.currentX, TILE_W)
      const wrappedY = wrapCoord(state.currentY, TILE_H)
      stage.style.transform = `translate3d(${wrappedX}px, ${wrappedY}px, 0)`
    }

    setStagePosition()

    const onPointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return
      const now = performance.now()
      state.dragging = true
      state.pointerId = e.pointerId
      state.startX = e.clientX
      state.startY = e.clientY
      state.lastX = e.clientX
      state.lastY = e.clientY
      state.lastMoveAt = now
      state.vx = 0
      state.vy = 0
      state.coastVx = 0
      state.coastVy = 0
      state.autoDriftBlend = 0
      lastInteractionAtRef.current = now
      dragMovedRef.current = false
      shaderInteractionRef.current.dragging = true
      shaderInteractionRef.current.pointerX =
        e.clientX / Math.max(window.innerWidth, 1)
      shaderInteractionRef.current.pointerY =
        1 - e.clientY / Math.max(window.innerHeight, 1)
      setIsDragging(true)
    }

    const onViewportPointerMove = (e) => {
      shaderInteractionRef.current.pointerX =
        e.clientX / Math.max(window.innerWidth, 1)
      shaderInteractionRef.current.pointerY =
        1 - e.clientY / Math.max(window.innerHeight, 1)
    }

    const onPointerMove = (e) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return
      const now = performance.now()
      const dx = e.clientX - state.lastX
      const dy = e.clientY - state.lastY
      const moveDt = Math.max((now - state.lastMoveAt) / 1000, 0.004)
      state.lastX = e.clientX
      state.lastY = e.clientY
      state.lastMoveAt = now

      if (
        !dragMovedRef.current &&
        Math.hypot(e.clientX - state.startX, e.clientY - state.startY) > 6
      ) {
        dragMovedRef.current = true
      }

      state.targetX += dx
      state.targetY += dy

      const instVx = Math.max(-2400, Math.min(2400, dx / moveDt))
      const instVy = Math.max(-2400, Math.min(2400, dy / moveDt))
      state.vx = state.vx * 0.55 + instVx * 0.45
      state.vy = state.vy * 0.55 + instVy * 0.45
      lastInteractionAtRef.current = now
    }

    const endDrag = (e) => {
      if (!state.dragging || e.pointerId !== state.pointerId) return
      const now = performance.now()
      state.dragging = false
      shaderInteractionRef.current.dragging = false
      lastInteractionAtRef.current = now
      setIsDragging(false)

      // Only carry smooth coast momentum if pointer moved recently
      if (now - state.lastMoveAt < 90) {
        state.coastVx = state.vx * 0.52
        state.coastVy = state.vy * 0.52
      } else {
        state.coastVx = 0
        state.coastVy = 0
      }
      state.vx = 0
      state.vy = 0
    }

    const onWheel = (e) => {
      e.preventDefault()
      state.autoDriftBlend = 0
      state.coastVx = 0
      state.coastVy = 0
      lastInteractionAtRef.current = performance.now()
      state.targetX -= e.deltaX * 1.15
      state.targetY -= e.deltaY * 1.15
    }

    const tick = (_time, deltaTime) => {
      const dt = Math.min(deltaTime / 1000, 0.05)

      if (introStartedRef.current && state.spread > 0) {
        const spreadEase = 1 - Math.exp(-3.1 * dt)
        state.spread += (0 - state.spread) * spreadEase
        if (state.spread <= 0.0008) {
          state.spread = 0
        }
        stage.style.setProperty('--spread', state.spread.toFixed(4))
      }

      if (!state.dragging && (Math.abs(state.coastVx) > 2 || Math.abs(state.coastVy) > 2)) {
        state.targetX += state.coastVx * dt
        state.targetY += state.coastVy * dt
        const decay = Math.exp(-4.2 * dt)
        state.coastVx *= decay
        state.coastVy *= decay
        lastInteractionAtRef.current = performance.now()
      } else if (!state.dragging) {
        state.coastVx = 0
        state.coastVy = 0
      }

      const ease = state.dragging
        ? 1 - Math.exp(-24 * dt)
        : 1 - Math.exp(-11 * dt)

      const idleMs = performance.now() - lastInteractionAtRef.current
      const canAutoDrift =
        !prefersReducedMotion &&
        !state.dragging &&
        !isCardHoveredRef.current &&
        !activePanelRef.current &&
        idleMs > 1400

      const targetBlend = canAutoDrift ? 1 : 0
      state.autoDriftBlend +=
        (targetBlend - state.autoDriftBlend) * (1 - Math.exp(-2.2 * dt))

      if (state.autoDriftBlend > 0.005) {
        // Whisper-quiet ambient drift (~6px/sec) so the canvas feels gently alive
        state.targetX -= 6 * dt * state.autoDriftBlend
        state.targetY -= 3 * dt * state.autoDriftBlend
      }

      const prevX = state.currentX
      const prevY = state.currentY

      state.currentX += (state.targetX - state.currentX) * ease
      state.currentY += (state.targetY - state.currentY) * ease

      const frameDx = state.currentX - prevX
      const frameDy = state.currentY - prevY
      const velScale = Math.max(dt * 900, 1)

      shaderInteractionRef.current.panX = -(state.currentX - initialX) / 1400
      shaderInteractionRef.current.panY = (state.currentY - initialY) / 1400
      shaderInteractionRef.current.velX = Math.max(
        -1,
        Math.min(1, frameDx / velScale),
      )
      shaderInteractionRef.current.velY = Math.max(
        -1,
        Math.min(1, -frameDy / velScale),
      )

      setStagePosition()
    }

    gsap.ticker.add(tick)
    viewport.addEventListener('pointerdown', onPointerDown)
    viewport.addEventListener('pointermove', onViewportPointerMove)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', endDrag)
    window.addEventListener('pointercancel', endDrag)
    viewport.addEventListener('wheel', onWheel, { passive: false })

    return () => {
      gsap.ticker.remove(tick)
      viewport.removeEventListener('pointerdown', onPointerDown)
      viewport.removeEventListener('pointermove', onViewportPointerMove)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', endDrag)
      window.removeEventListener('pointercancel', endDrag)
      viewport.removeEventListener('wheel', onWheel)
    }
  }, [])

  const handleCardHoverChange = (hovered) => {
    isCardHoveredRef.current = hovered
  }

  const handleSelectPortfolio = (portfolioId) => {
    if (dragMovedRef.current) return
    lastInteractionAtRef.current = performance.now()
    setDetailError('')
    setSelectedPortfolioId(portfolioId)
    setActivePanel('detail')
  }

  const handleAppreciate = async (portfolioId) => {
    if (isAppreciating) return
    const wasAppreciated = (currentUser.appreciatedPortfolioIds || []).includes(
      portfolioId,
    )
    if (!wasAppreciated) {
      setAppreciateBurstKey((k) => k + 1)
      if (burstTimerRef.current) {
        window.clearTimeout(burstTimerRef.current)
      }
      burstTimerRef.current = window.setTimeout(() => {
        setAppreciateBurstKey(0)
      }, 650)
    }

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
      setSelectedPortfolioId((prev) => prev || res.portfolio.id)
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
    <div className="relative h-dvh w-screen overflow-hidden bg-[#000000] text-[#FFFFFF] font-sans">
      {/* Portfolio-powered Opening Preloader */}
      <OpeningLoader
        portfolios={portfolios}
        isDataReady={!isLoading}
        onDone={() => setLoaderDone(true)}
      />

      {/* Top Navigation Pill */}
      <header className="fixed top-3 left-1/2 z-50 w-max max-w-[calc(100vw-20px)] -translate-x-1/2 cursor-default sm:top-4">
        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-1 rounded-full border border-white/10 bg-[#000000]/90 p-1 backdrop-blur-md sm:gap-1.5 sm:p-1.5"
        >
          <button
            type="button"
            onClick={() =>
              setActivePanel((prev) =>
                prev === 'leaderboard' ? null : 'leaderboard',
              )
            }
            aria-expanded={activePanel === 'leaderboard'}
            className={`cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-all duration-200 active:scale-[0.97] sm:px-5 sm:py-2 sm:text-[14px] ${
              activePanel === 'leaderboard'
                ? 'bg-white/[0.18] ring-1 ring-white/25'
                : 'bg-white/[0.06] hover:bg-white/[0.13]'
            }`}
          >
            Leaderboard
          </button>

          <button
            type="button"
            onClick={() =>
              setActivePanel((prev) => (prev === 'submit' ? null : 'submit'))
            }
            aria-expanded={activePanel === 'submit'}
            className="group relative flex cursor-pointer items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full bg-[#FFFFFF] px-3 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#000000] transition-all duration-200 hover:bg-[#F3F3F3] active:scale-[0.97] sm:gap-2 sm:px-5 sm:py-2 sm:text-[14px]"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-black/[0.07] to-transparent transition-transform duration-500 ease-out group-hover:translate-x-full"
            />
            <span>Submit Portfolio</span>
            <Plus
              size={14}
              weight="regular"
              aria-hidden="true"
              className={`transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                activePanel === 'submit'
                  ? 'rotate-45 scale-110'
                  : 'group-hover:rotate-90 group-hover:scale-110'
              }`}
            />
          </button>

          {topRanked && (
            <button
              type="button"
              onClick={() => {
                setDetailError('')
                setSelectedPortfolioId(topRanked.id)
                setActivePanel('detail')
              }}
              className="group flex min-w-0 cursor-pointer items-center gap-1 whitespace-nowrap rounded-full bg-[#FF4124] px-3 py-1.5 text-[12px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-all duration-250 hover:brightness-110 active:scale-[0.97] sm:gap-1.5 sm:px-5 sm:py-2 sm:text-[14px]"
            >
              <FlameEmberIcon size={12} />
              <span>#1</span>
              <span className="inline-block h-1 w-1 shrink-0 rounded-full bg-[#FFFFFF] animate-pulse" />
              <span className="max-w-[90px] truncate sm:max-w-none">{topRanked.label}</span>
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
        {/* Subtle grainy silk shader background over #000000 */}
        <GrainyShaderBackground interactionRef={shaderInteractionRef} />

        <main
          ref={stageRef}
          className="relative z-10 will-change-transform"
          style={{
            width: TILE_W * 3,
            height: TILE_H * 3,
            '--spread': 1,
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
                isLoading={isLoading}
                onSelectPortfolio={handleSelectPortfolio}
                onCardHoverChange={handleCardHoverChange}
              />
            )),
          )}
        </main>

        {/* Clean Empty-Board State when no portfolios exist in DB yet */}
        {!isLoading && portfolios.length === 0 && (
          <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center">
            <div className="pointer-events-auto flex max-w-[340px] flex-col items-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#000000]/75 px-3 py-1 text-[11px] font-medium text-[#FFFFFF]/80 backdrop-blur-md">
                <FlameEmberIcon size={11} active />
                <span>outpost</span>
              </span>
              <p className="mt-3 text-[15px] font-medium tracking-[-0.02em] text-[#FFFFFF]/80">
                {bootstrapError
                  ? 'Database connection unavailable'
                  : 'No portfolios on the board yet'}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[#FFFFFF]/50">
                {bootstrapError ||
                  'Drop your live portfolio link and claim the #1 spot.'}
              </p>
              {bootstrapError ? (
                <button
                  type="button"
                  onClick={handleRetryBootstrap}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF4124] px-5 py-2.5 text-[12px] font-medium text-[#FFFFFF] transition-colors duration-200 hover:bg-[#EA381C] active:scale-[0.97]"
                >
                  <span>Retry connection</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActivePanel('submit')}
                  className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF4124] px-5 py-2.5 text-[12px] font-medium text-[#FFFFFF] transition-colors duration-200 hover:bg-[#EA381C] active:scale-[0.97]"
                >
                  <span>Submit the first portfolio</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Subtle Bottom Winner Announcement Countdown */}
      <AnnouncementCountdown />

      {/* Subtle backdrop scrim when a side panel is open */}
      <div
        aria-hidden="true"
        onClick={() => setActivePanel(null)}
        className={`fixed inset-0 z-[55] bg-black/45 backdrop-blur-[2px] transition-opacity duration-300 ${
          activePanel === 'leaderboard' || activePanel === 'detail'
            ? 'pointer-events-auto opacity-100'
            : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Leaderboard Side Panel */}
      <LeaderboardPanel
        isOpen={activePanel === 'leaderboard'}
        onClose={() => setActivePanel(null)}
        entries={leaderboard}
        onSelectPortfolio={(id) => {
          setDetailError('')
          setSelectedPortfolioId(id)
          setActivePanel('detail')
        }}
      />

      {/* Submit Portfolio Full-Screen Experience */}
      <SubmitPortfolioPanel
        isOpen={activePanel === 'submit'}
        onClose={() => setActivePanel(null)}
        submittedData={currentUser.submittedPortfolio}
        onSubmitPortfolio={handleSubmitPortfolio}
        userHandle={currentUser.handle}
      />

      {/* Portfolio Detail Side Panel */}
      <PortfolioDetailPanel
        portfolio={selectedPortfolio}
        isOpen={activePanel === 'detail'}
        onClose={() => setActivePanel(null)}
        appreciatedIds={currentUser.appreciatedPortfolioIds || []}
        onAppreciate={handleAppreciate}
        appreciateBurstKey={appreciateBurstKey}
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
