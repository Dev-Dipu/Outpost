'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Check, LinkSimple, PaperPlaneRight, X } from '@phosphor-icons/react'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'
import { LazyImage } from '@/components/LazyImage'
import { OutpostBrandBadge } from '@/components/OutpostBrandBadge'

const MAX_APPRECIATIONS = 5

export function PortfolioDetailPanel({
  portfolio,
  isOpen,
  onClose,
  appreciatedIds,
  onAppreciate,
  appreciateBurstKey = 0,
  comments,
  onAddComment,
  userHandle,
  maxAppreciations = MAX_APPRECIATIONS,
  isAppreciating = false,
  isCommenting = false,
  actionError = '',
}) {
  const panelRef = useRef(null)
  const hasMountedRef = useRef(false)
  const [commentInput, setCommentInput] = useState('')

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    const targetX = isOpen ? 0 : panel.offsetWidth + 24

    if (!hasMountedRef.current) {
      hasMountedRef.current = true
      gsap.set(panel, { x: targetX })
      return
    }

    gsap.to(panel, {
      x: targetX,
      duration: 0.35,
      ease: 'power3.out',
      overwrite: 'auto',
    })
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const isAppreciated = portfolio ? appreciatedIds.includes(portfolio.id) : false
  const usedCount = appreciatedIds.length
  const remainingCount = Math.max(0, maxAppreciations - usedCount)
  const isLimitReached = !isAppreciated && remainingCount === 0
  const totalAppreciations = portfolio
    ? (portfolio.appreciationCount ?? portfolio.baseAppreciations ?? 0)
    : 0
  const displayHandle = userHandle || '@guest'

  const handleCommentSubmit = async (e) => {
    e.preventDefault()
    if (!portfolio || !commentInput.trim() || isCommenting) return

    const ok = await onAddComment(portfolio.id, commentInput.trim())
    if (ok) {
      setCommentInput('')
    }
  }

  return (
    <aside
      ref={panelRef}
      aria-label="Portfolio Details"
      aria-hidden={!isOpen}
      className={`panel-scroll fixed top-3 right-3 bottom-3 left-3 z-[60] flex flex-col overflow-y-auto overflow-x-hidden sm:overflow-hidden rounded-[10px] bg-[#FFFFFF] px-4 py-4 text-[#000000] select-text cursor-default sm:top-5 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[460px] sm:px-8 sm:py-6 md:w-[520px] lg:w-[min(43vw,620px)] ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-center justify-between">
        <OutpostBrandBadge />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close portfolio details"
          className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF] transition-all duration-200 hover:scale-105 hover:bg-[#EA381C] active:scale-95"
        >
          <X
            size={16}
            weight="regular"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:rotate-90"
          />
        </button>
      </div>

      {portfolio && (
        <>
          {/* Header */}
          <div className="mt-4 mb-3 flex shrink-0 items-baseline justify-between gap-4 sm:mt-5 sm:mb-3.5">
            <div className="min-w-0">
              <h2 className="truncate text-[22px] font-semibold leading-tight tracking-[-0.03em] text-[#000000] sm:text-[28px]">
                {portfolio.label}
              </h2>
              <p className="mt-0.5 truncate text-[12px] font-normal text-[#000000]/65 sm:text-[13px]">
                by {portfolio.creator}
              </p>
            </div>
          </div>

          {/* Rectangle Portfolio Preview */}
          <div className="group h-[175px] w-full shrink-0 overflow-hidden rounded-[8px] border-[4px] border-[#000000] bg-[#000000] sm:h-[235px]">
            <LazyImage
              src={portfolio.src}
              alt={portfolio.alt}
              priority
              fallbackLabel={portfolio.label}
              containerClassName="h-full w-full rounded-[4px]"
              className="block h-full w-full object-cover scale-100 group-hover:scale-[1.02]"
            />
          </div>

          {/* Appreciations Count + Redirect Link */}
          <div className="mt-3.5 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[#000000]/10 pb-3 sm:mt-4 sm:pb-3.5">
            <div className="flex items-center gap-1.5 text-[13px] font-semibold tabular-nums text-[#000000] sm:text-[14px]">
              <span className="text-[#FF4124]">
                <FlameEmberIcon
                  size={16}
                  active={isAppreciated}
                  burstKey={appreciateBurstKey}
                  emberColor="#FF4124"
                  glowColor="rgba(255, 65, 36, 0.7)"
                />
              </span>
              <span>{totalAppreciations} appreciations</span>
            </div>

            <a
              href={portfolio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex max-w-[190px] items-center gap-1.5 text-[12px] font-medium text-[#000000] transition-colors duration-200 hover:text-[#FF4124] sm:max-w-none sm:text-[13px]"
            >
              <LinkSimple
                size={14}
                weight="regular"
                aria-hidden="true"
                className="shrink-0 text-[#000000]/65 transition-colors duration-200 group-hover:text-[#FF4124]"
              />
              <span className="truncate">{portfolio.label}</span>
            </a>
          </div>

          {/* Appreciate Action + 5-Limit Indicator */}
          <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#000000]/10 pb-3.5 sm:mt-3.5 sm:gap-4 sm:pb-4">
            <button
              type="button"
              disabled={isLimitReached || isAppreciating}
              onClick={() => onAppreciate(portfolio.id)}
              title={isAppreciated ? 'Click to remove appreciation' : undefined}
              className={`group relative flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] transition-all duration-200 active:scale-[0.96] ${
                isAppreciated
                  ? 'cursor-pointer bg-[#000000] text-[#FFFFFF] hover:bg-[#191919]'
                  : isLimitReached
                    ? 'cursor-not-allowed bg-[#000000]/10 text-[#000000]/40'
                    : 'cursor-pointer bg-[#FF4124] text-[#FFFFFF] hover:bg-[#EA381C]'
              }`}
            >
              {isAppreciated ? (
                <>
                  <Check size={14} weight="bold" aria-hidden="true" />
                  <span>Appreciated</span>
                </>
              ) : isLimitReached ? (
                <span>Limit Reached</span>
              ) : (
                <>
                  <FlameEmberIcon
                    size={14}
                    burstKey={appreciateBurstKey}
                  />
                  <span>Appreciate</span>
                </>
              )}
            </button>

            <span className="text-[12px] font-normal tabular-nums text-[#000000]/65">
              {remainingCount} of {maxAppreciations} appreciations left
            </span>
          </div>

          {actionError && (
            <p className="mt-3 text-[12px] font-medium text-[#FF4124]">
              {actionError}
            </p>
          )}

          {/* Comments Section - Chat Style */}
          <div className="mt-4 flex min-h-0 flex-1 flex-col">
            <h3 className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/75">
              Comments ({comments.length})
            </h3>

            <ul className="panel-scroll mt-3 flex min-h-[120px] max-h-[260px] flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden pr-1 sm:max-h-none">
              {comments.map((comment) => {
                const isOwn = Boolean(comment.isOwn)
                return (
                  <li
                    key={comment.id}
                    className={`animate-comment-in flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[82%] rounded-[14px] px-3.5 py-2.5 text-[13px] leading-snug ${
                        isOwn
                          ? 'rounded-tr-[4px] bg-[#FF4124] text-[#FFFFFF]'
                          : 'rounded-tl-[4px] bg-[#000000]/[0.06] text-[#000000]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold opacity-75">
                        {comment.handle}
                      </p>
                      <p className="mt-0.5">{comment.text}</p>
                      <p
                        className={`mt-1 text-right text-[10px] tabular-nums ${
                          isOwn ? 'text-[#FFFFFF]/75' : 'text-[#000000]/45'
                        }`}
                      >
                        {comment.time || 'Just now'}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>

            {/* Drop a Comment */}
            <form onSubmit={handleCommentSubmit} className="shrink-0 pt-3">
              <div className="flex items-end gap-2 pt-1">
                <label
                  htmlFor="detail-comment-input"
                  className="min-w-0 flex-1 cursor-text border-b border-[#000000]/20 pb-2 transition-colors duration-200 focus-within:border-[#000000]"
                >
                  <input
                    id="detail-comment-input"
                    type="text"
                    required
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder={`Comment as ${displayHandle}...`}
                    aria-label="Comment"
                    disabled={isCommenting}
                    className="w-full bg-transparent text-[13px] text-[#000000] placeholder:text-[#000000]/35 focus:outline-none"
                  />
                </label>
                <button
                  type="submit"
                  disabled={isCommenting}
                  aria-label="Post comment"
                  className="group flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF] transition-all duration-200 hover:scale-105 hover:bg-[#EA381C] active:scale-95 disabled:opacity-60"
                >
                  <PaperPlaneRight
                    size={14}
                    weight="regular"
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-[1px] group-hover:-translate-y-[1px]"
                  />
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </aside>
  )
}
