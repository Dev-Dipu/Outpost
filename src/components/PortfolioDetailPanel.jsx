'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  BehanceLogo,
  Check,
  DribbbleLogo,
  GithubLogo,
  Globe,
  InstagramLogo,
  LinkSimple,
  LinkedinLogo,
  PaperPlaneRight,
  X,
  XLogo,
} from '@phosphor-icons/react'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'
import { LazyImage } from '@/components/LazyImage'
import { OutpostBrandBadge } from '@/components/OutpostBrandBadge'

const MAX_APPRECIATIONS = 5

function resolveSocialLink(rawSocial) {
  const trimmed = typeof rawSocial === 'string' ? rawSocial.trim() : ''
  if (!trimmed) return null

  let candidate = trimmed
  let defaultLabel = 'Social'
  if (trimmed.startsWith('@')) {
    const handle = trimmed.slice(1).replace(/^\/+/, '')
    if (!handle) return null
    candidate = `https://x.com/${handle}`
    defaultLabel = `X (${trimmed})`
  } else if (!/^https?:\/\//i.test(trimmed)) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return null
    candidate = `https://${trimmed}`
  }

  let parsed
  try {
    parsed = new URL(candidate)
  } catch {
    return null
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null

  const host = parsed.hostname.toLowerCase().replace(/^www\./, '')
  if (!host.includes('.')) return null

  if (host.includes('instagram.com')) {
    return { href: parsed.toString(), platform: 'instagram', label: 'Instagram' }
  }
  if (host === 'x.com' || host.endsWith('.x.com') || host.includes('twitter.com')) {
    return { href: parsed.toString(), platform: 'x', label: defaultLabel === 'Social' ? 'X' : defaultLabel }
  }
  if (host.includes('linkedin.com')) {
    return { href: parsed.toString(), platform: 'linkedin', label: 'LinkedIn' }
  }
  if (host.includes('github.com')) {
    return { href: parsed.toString(), platform: 'github', label: 'GitHub' }
  }
  if (host.includes('dribbble.com')) {
    return { href: parsed.toString(), platform: 'dribbble', label: 'Dribbble' }
  }
  if (host.includes('behance.net')) {
    return { href: parsed.toString(), platform: 'behance', label: 'Behance' }
  }
  return { href: parsed.toString(), platform: 'web', label: host }
}

function SocialPlatformIcon({ platform, size = 15 }) {
  switch (platform) {
    case 'instagram':
      return <InstagramLogo size={size} weight="regular" aria-hidden="true" />
    case 'x':
      return <XLogo size={size} weight="regular" aria-hidden="true" />
    case 'linkedin':
      return <LinkedinLogo size={size} weight="regular" aria-hidden="true" />
    case 'github':
      return <GithubLogo size={size} weight="regular" aria-hidden="true" />
    case 'dribbble':
      return <DribbbleLogo size={size} weight="regular" aria-hidden="true" />
    case 'behance':
      return <BehanceLogo size={size} weight="regular" aria-hidden="true" />
    default:
      return <Globe size={size} weight="regular" aria-hidden="true" />
  }
}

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
  const isCurrentUserAuthor = Boolean(portfolio?.isSubmittedByCurrentUser)
  const socialLink = portfolio ? resolveSocialLink(portfolio.social) : null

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
      aria-label="Work Details"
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
          aria-label="Close work details"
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

            <div className="flex min-w-0 items-center gap-2.5">
              {socialLink && (
                <>
                  <a
                    href={socialLink.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${portfolio.creator}'s ${socialLink.label}`}
                    title={socialLink.label}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#000000]/12 bg-[#000000]/[0.03] text-[#000000]/75 transition-all duration-200 hover:border-[#FF4124]/40 hover:bg-[#FF4124]/10 hover:text-[#FF4124] active:scale-95"
                  >
                    <SocialPlatformIcon platform={socialLink.platform} size={14} />
                  </a>
                  <span className="h-3.5 w-px shrink-0 bg-[#000000]/12" aria-hidden="true" />
                </>
              )}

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

            <ul className="panel-scroll mt-3 flex min-h-[120px] max-h-[260px] flex-1 flex-col gap-2.5 overflow-y-auto overflow-x-hidden pr-1 sm:max-h-none">
              {comments.length === 0 ? (
                <li className="py-6 text-center text-[12px] text-[#000000]/40">
                  No comments yet — leave a quick note.
                </li>
              ) : (
                comments.map((comment) => {
                  const isOwn = Boolean(comment.isOwn)
                  const isAuthor = Boolean(comment.isAuthor)
                  return (
                    <li
                      key={comment.id}
                      className={`animate-comment-in flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`min-w-[116px] max-w-[82%] rounded-[14px] px-3.5 py-2.5 text-[13px] leading-[1.4] ${
                          isOwn
                            ? 'rounded-tr-[4px] bg-[#FF4124] text-[#FFFFFF]'
                            : 'rounded-tl-[4px] border border-[#000000]/[0.06] bg-[#000000]/[0.04] text-[#000000]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3">
                          {isAuthor ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-1.5 py-[2px] text-[10px] font-medium leading-none tracking-[-0.01em] ${
                                isOwn
                                  ? 'border border-[#FFFFFF]/25 bg-[#FFFFFF]/12 text-[#FFFFFF]/95'
                                  : 'border border-[#000000]/10 bg-[#FFFFFF] text-[#000000]/75'
                              }`}
                            >
                              <span
                                className={`h-1 w-1 rounded-full ${
                                  isOwn ? 'bg-[#FFFFFF]' : 'bg-[#FF4124]'
                                }`}
                              />
                              <span>Author</span>
                            </span>
                          ) : (
                            <span
                              className={`text-[10.5px] font-medium tracking-[-0.01em] ${
                                isOwn ? 'text-[#FFFFFF]/80' : 'text-[#000000]/55'
                              }`}
                            >
                              {comment.handle}
                            </span>
                          )}

                          <span
                            className={`shrink-0 text-[10px] tabular-nums ${
                              isOwn ? 'text-[#FFFFFF]/70' : 'text-[#000000]/40'
                            }`}
                          >
                            {comment.time || 'Just now'}
                          </span>
                        </div>

                        <p className="mt-1.5 break-words">{comment.text}</p>
                      </div>
                    </li>
                  )
                })
              )}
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
                    placeholder={`Comment as ${isCurrentUserAuthor ? 'Author' : displayHandle}...`}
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
