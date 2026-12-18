'use client'

import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { X } from '@phosphor-icons/react'
import { LazyImage } from '@/components/LazyImage'
import { OutpostBrandBadge } from '@/components/OutpostBrandBadge'

export function LeaderboardPanel({
  isOpen,
  onClose,
  entries = [],
  onSelectPortfolio,
}) {
  const panelRef = useRef(null)
  const hasMountedRef = useRef(false)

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

  return (
    <aside
      ref={panelRef}
      aria-label="Leaderboard"
      aria-hidden={!isOpen}
      className={`panel-scroll fixed top-3 right-3 bottom-3 left-3 z-[60] flex flex-col overflow-hidden rounded-[10px] bg-[#FFFFFF] px-4 py-4 text-[#000000] select-text cursor-default sm:top-5 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[460px] sm:px-8 sm:py-6 md:w-[520px] lg:w-[min(43vw,620px)] ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top Bar */}
      <div className="flex shrink-0 items-center justify-between">
        <OutpostBrandBadge />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close leaderboard"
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

      {/* Heading */}
      <div className="mt-5 mb-4 shrink-0 sm:mt-7 sm:mb-5">
        <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#000000] sm:text-[32px]">
          Leaderboard
        </h2>
        <p className="mt-1 text-[12px] font-normal text-[#000000]/70 sm:text-[13px]">
          Top 10 most appreciated creators of all time
        </p>
      </div>

      {/* Table Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-[#000000]/10 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/80">
        <span className="pl-2">#</span>
        <span>APPRECIATIONS</span>
      </div>

      {/* Rows */}
      <ul className="panel-scroll min-h-0 flex-1 divide-y divide-[#000000]/10 overflow-y-auto overflow-x-hidden pr-1">
        {entries.length === 0 ? (
          <li className="py-6 text-[13px] text-[#000000]/60">
            No portfolios ranked yet.
          </li>
        ) : (
          entries.map((item) => (
            <li key={item.id || item.rank}>
              <button
                type="button"
                onClick={() => item.id && onSelectPortfolio?.(item.id)}
                className="group flex w-full cursor-pointer items-center justify-between gap-3 rounded-[6px] px-2 py-3 text-left transition-colors duration-200 hover:bg-[#000000]/[0.035] active:scale-[0.995]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
                  <span className="w-6 shrink-0 text-[13px] font-semibold tabular-nums text-[#000000] transition-colors duration-200 group-hover:text-[#FF4124]">
                    {item.rank}
                  </span>

                  <LazyImage
                    src={item.avatar}
                    alt={item.name}
                    tone="light"
                    fallbackLabel={(item.name || '?').slice(0, 2).toUpperCase()}
                    containerClassName="h-9 w-9 shrink-0 rounded-[2px] bg-[#000000]/5"
                    className="block h-full w-full object-cover object-top group-hover:scale-105"
                  />

                  <div className="flex min-w-0 flex-1 flex-col transition-transform duration-200 group-hover:translate-x-0.5">
                    <span className="truncate text-[14px] font-medium leading-snug tracking-[-0.01em] text-[#000000] sm:text-[15px]">
                      {item.name}
                    </span>
                    {item.domain && (
                      <span className="truncate text-[12px] font-normal leading-snug text-[#000000]/75">
                        {item.domain}
                      </span>
                    )}
                  </div>
                </div>

                <span className="shrink-0 text-[14px] font-semibold tabular-nums text-[#000000] transition-colors duration-200 group-hover:text-[#FF4124]">
                  {item.appreciations}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </aside>
  )
}
