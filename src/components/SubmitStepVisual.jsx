'use client'

import { useEffect, useRef } from 'react'
import { Check, Lock } from '@phosphor-icons/react'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'

const KEYCAP_COLS = 6
const KEYCAP_ROWS = 3

function detectSocialPlatform(value) {
  const v = (value || '').trim().toLowerCase()
  if (!v) return 'SIGNAL'
  if (v.includes('x.com') || v.includes('twitter.com')) return 'X'
  if (v.includes('instagram.com')) return 'IG'
  if (v.includes('linkedin.com')) return 'IN'
  if (v.includes('github.com')) return 'GH'
  if (v.includes('dribbble.com')) return 'DR'
  if (v.includes('behance.net')) return 'BE'
  if (v.startsWith('@')) return 'HANDLE'
  return 'WEB'
}

export function extractDomainLabel(rawUrl) {
  const trimmed = (rawUrl || '').trim()
  if (!trimmed) return ''
  try {
    const withProto = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`
    const parsed = new URL(withProto)
    return parsed.hostname.replace(/^www\./i, '')
  } catch {
    return trimmed.replace(/^https?:\/\//i, '').split('/')[0]
  }
}

export function SubmitStepVisual({
  stepIndex,
  form,
  isValidEmail,
  isValidUrl,
  previewUrl = '',
  previewStatus = 'idle',
  userHandle,
  pulseKey,
  pointerRef,
  isSubmitted = false,
}) {
  const tiltRef = useRef(null)

  useEffect(() => {
    const el = tiltRef.current
    if (!el) return

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    let curX = 0
    let curY = 0
    let rafId = 0

    const tick = () => {
      const ptr = pointerRef?.current || { x: 0.5, y: 0.5 }
      const targetRotY = (ptr.x - 0.5) * 14
      const targetRotX = (0.5 - ptr.y) * 10
      curX += (targetRotX - curX) * 0.08
      curY += (targetRotY - curY) * 0.08

      el.style.transform = `perspective(950px) rotateX(${curX.toFixed(2)}deg) rotateY(${curY.toFixed(2)}deg)`
      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)
    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [pointerRef])

  const domain = extractDomainLabel(form.portfolioUrl)
  const activeKeycap = pulseKey % (KEYCAP_COLS * KEYCAP_ROWS)
  const platformTag = detectSocialPlatform(form.social)

  return (
    <div className="flex w-full items-center justify-center">
      <div
        ref={tiltRef}
        key={`${stepIndex}-${isSubmitted ? 'done' : 'edit'}`}
        className="animate-submit-visual w-full max-w-[360px] will-change-transform [transform-style:preserve-3d]"
      >
        {/* Step 0: Name -> Outpost Dark Studio Terminal + Mechanical Keycap Deck */}
        {!isSubmitted && stepIndex === 0 && (
          <div className="flex flex-col items-center">
            <div className="w-full rounded-[14px] border border-white/15 bg-gradient-to-b from-[#171717] to-[#0D0D0D] p-3.5">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4124]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/10" />
                </div>
                <span className="text-[9px] font-medium uppercase tracking-[0.08em] text-white/35">
                  outpost studio
                </span>
              </div>

              <div className="relative overflow-hidden rounded-[8px] border border-white/10 bg-[#050505] px-4 py-6 sm:px-5 sm:py-7">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(255,65,36,0.12),transparent_65%)]"
                />
                <p className="font-mono text-[11px] text-white/40">
                  ~/outpost/submit
                </p>
                <p className="mt-2 truncate font-mono text-[19px] font-medium tracking-[-0.02em] text-[#FFFFFF] sm:text-[22px]">
                  <span>hello, </span>
                  <span className="text-[#FF4124]">
                    {form.name.trim() || 'creator'}
                  </span>
                  <span className="animate-caret-blink ml-0.5 inline-block h-[18px] w-[8px] translate-y-[2px] bg-[#FF4124]" />
                </p>
                <p className="mt-4 font-mono text-[10px] text-white/35">
                  session {userHandle || '@guest'} · ready
                </p>
              </div>
            </div>

            <div className="h-3 w-16 border-x border-white/10 bg-[#0F0F0F]" />

            <div className="w-[92%] rounded-[10px] border border-white/15 bg-[#121212] p-2.5">
              <div className="grid grid-cols-6 gap-1.5">
                {Array.from({ length: KEYCAP_COLS * KEYCAP_ROWS }).map((_, i) => {
                  const isAccent = i === 0
                  const isLit = pulseKey > 0 && i === activeKeycap
                  return (
                    <span
                      key={i}
                      className={`h-3.5 rounded-[3px] border transition-all duration-150 ${
                        isAccent
                          ? 'border-[#FF4124]/60 bg-[#FF4124]'
                          : isLit
                            ? 'translate-y-[1px] border-white/45 bg-white/25'
                            : 'border-white/10 bg-[#1B1B1B]'
                      }`}
                    />
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Email -> Outpost Sealed Dispatch Card */}
        {!isSubmitted && stepIndex === 1 && (
          <div className="rounded-[14px] border border-white/15 bg-gradient-to-b from-[#141414] to-[#0A0A0A] p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-white/50">
                Dispatch · Private Channel
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/60">
                <Lock size={10} weight="regular" aria-hidden="true" />
                <span>Hidden</span>
              </span>
            </div>

            <div className="mt-5 space-y-3.5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/40">
                  Recipient
                </p>
                <p
                  className={`mt-1 truncate text-[16px] font-medium tracking-[-0.01em] transition-colors duration-200 ${
                    isValidEmail ? 'text-[#FFFFFF]' : 'text-white/45'
                  }`}
                >
                  {form.email.trim() || 'you@domain.com'}
                </p>
              </div>

              <div className="rounded-[8px] border border-white/[0.08] bg-[#060606] px-3.5 py-3">
                <p className="text-[11px] leading-relaxed text-white/55">
                  Used strictly for winner announcements and submission
                  verification. Never shown publicly on the Outpost canvas.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-[11px] text-white/45">
                {isValidEmail ? 'Valid channel locked' : 'Waiting for valid email'}
              </span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                  isValidEmail
                    ? 'border-[#FF4124] bg-[#FF4124] text-[#FFFFFF]'
                    : 'border-white/15 bg-white/[0.04] text-white/45'
                }`}
              >
                <FlameEmberIcon size={14} active={isValidEmail} />
              </span>
            </div>
          </div>
        )}

        {/* Step 2: Portfolio Link -> Live Hero Screen Preview Card */}
        {!isSubmitted && stepIndex === 2 && (
          <div className="w-full">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="max-w-[190px] truncate rounded-full bg-[#FFFFFF] px-3 py-1 text-[11px] font-medium leading-none tracking-[-0.01em] text-[#000000]">
                  {domain || 'your-site.app'}
                </span>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-[#FF4124] px-2.5 py-1 text-[11px] font-medium leading-none text-[#FFFFFF]">
                  <FlameEmberIcon size={11} active={isValidUrl} />
                  <span className="tabular-nums">x 0</span>
                </span>
              </div>
              <span className="text-[10px] text-white/45">
                {previewStatus === 'loading'
                  ? 'Capturing hero...'
                  : previewUrl
                    ? 'Live hero ready'
                    : isValidUrl
                      ? 'Preparing preview'
                      : 'Enter URL'}
              </span>
            </div>

            <div className="overflow-hidden rounded-[8px] border-[4px] border-[#000000] bg-[#080808] outline-[1.5px] outline-white/25">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0D0D0D]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`${domain || 'Portfolio'} live hero preview`}
                    draggable={false}
                    className="block h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className={`flex h-full w-full flex-col justify-between p-4 ${
                      previewStatus === 'loading' ? 'shimmer-dark' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                        <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-black/50 px-2 py-0.5 text-[9px] text-white/60">
                        {previewStatus === 'loading'
                          ? 'Loading site hero...'
                          : 'First hero screen'}
                      </span>
                    </div>

                    <div>
                      <p className="truncate text-[18px] font-semibold tracking-[-0.03em] text-[#FFFFFF]">
                        {domain || 'your-portfolio.com'}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-white/55">
                        by {form.name.trim() || 'Creator'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Social -> Tactile Creator Signal Pass */}
        {!isSubmitted && stepIndex === 3 && (
          <div className="rounded-[14px] border border-white/15 bg-gradient-to-br from-[#161616] via-[#0C0C0C] to-[#080808] p-5">
            <div className="flex items-center justify-between">
              <span className="rounded-full bg-[#FF4124] px-2.5 py-1 text-[10px] font-semibold tracking-[0.06em] text-[#FFFFFF]">
                {platformTag}
              </span>
              <span className="text-[10px] font-medium text-white/40">
                CREATOR SIGNAL
              </span>
            </div>

            <div className="mt-7">
              <p className="truncate text-[20px] font-semibold tracking-[-0.02em] text-[#FFFFFF]">
                {form.social.trim() || '@optional'}
              </p>
              <p className="mt-1 truncate text-[12px] text-white/55">
                {form.name.trim() || 'Creator'} · {domain || 'outpost'}
              </p>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-3.5 text-[11px] text-white/45">
              <span>Handle {userHandle || '@guest'}</span>
              <span>Optional step</span>
            </div>
          </div>
        )}

        {/* Step 4 (Confirmation) OR Submitted Pass -> Real Hero Canvas Card Preview */}
        {(isSubmitted || stepIndex === 4) && (
          <div className="rounded-[14px] border border-white/15 bg-[#0A0A0A] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/55">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isSubmitted ? 'bg-[#FF4124]' : 'bg-white/60 animate-pulse'
                  }`}
                />
                <span>{isSubmitted ? 'Live on Canvas' : 'Real Hero Preview'}</span>
              </span>
              <span className="text-[10px] text-white/45">
                {userHandle || '@guest'}
              </span>
            </div>

            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="max-w-[170px] truncate rounded-full bg-[#FFFFFF] px-2.5 py-1 text-[10px] font-medium leading-none text-[#000000]">
                {domain || 'portfolio'}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-[#FF4124] px-2 py-1 text-[10px] font-medium leading-none text-[#FFFFFF]">
                {isSubmitted ? (
                  <Check size={10} weight="bold" aria-hidden="true" />
                ) : (
                  <FlameEmberIcon size={10} active />
                )}
                <span>{isSubmitted ? 'Live' : 'Ready'}</span>
              </span>
            </div>

            <div className="overflow-hidden rounded-[8px] border-[4px] border-[#000000] bg-[#060606] outline-[1.5px] outline-white/25">
              <div className="relative aspect-[16/10] w-full bg-[#0D0D0D]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt={`${domain || 'Portfolio'} hero preview`}
                    draggable={false}
                    className="block h-full w-full object-cover"
                  />
                ) : (
                  <div
                    className={`flex h-full w-full flex-col justify-between p-4 ${
                      previewStatus === 'loading' ? 'shimmer-dark' : ''
                    }`}
                  >
                    <span className="text-[10px] text-white/45">
                      {previewStatus === 'loading'
                        ? 'Capturing live hero screen...'
                        : 'Live capture ready on drop'}
                    </span>
                    <div>
                      <p className="truncate text-[17px] font-semibold tracking-[-0.02em] text-[#FFFFFF]">
                        {form.name.trim() || 'Creator'}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-white/55">
                        {domain || 'Outpost Gallery'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
