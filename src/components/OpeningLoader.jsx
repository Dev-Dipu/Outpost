'use client'

import { useEffect, useMemo, useState } from 'react'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'

const FALLBACK_REEL = [
  { src: '/media/portfolio4.png', label: 'kreo1st.app' },
  { src: '/media/portfolio5.png', label: 'genrage.studio' },
  { src: '/media/portfolio6.png', label: 'everdion.co' },
  { src: '/media/portfolio1.png', label: 'inskin.ritual' },
  { src: '/media/portfolio3.png', label: 'ttsconsult.ae' },
]

export function OpeningLoader({ portfolios = [], isDataReady = false, onDone }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const [minTimeDone, setMinTimeDone] = useState(false)
  const [isExiting, setIsExiting] = useState(false)
  const [isGone, setIsGone] = useState(false)

  const slides = useMemo(() => {
    if (portfolios.length > 0) {
      return portfolios.slice(0, 5).map((p) => ({
        src: p.src,
        label: p.label,
      }))
    }
    return FALLBACK_REEL
  }, [portfolios])

  useEffect(() => {
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReducedMotion) {
      queueMicrotask(() => {
        setProgress(100)
        setMinTimeDone(true)
      })
      return
    }

    const totalMs = 1350
    const startedAt = performance.now()

    const frameTimer = window.setInterval(() => {
      setActiveIndex((prev) => prev + 1)
    }, 220)

    let rafId = 0
    const tick = (now) => {
      const ratio = Math.min(1, (now - startedAt) / totalMs)
      const eased = 1 - Math.pow(1 - ratio, 2.2)
      setProgress(Math.round(eased * 100))
      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick)
      } else {
        setMinTimeDone(true)
      }
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.clearInterval(frameTimer)
      window.cancelAnimationFrame(rafId)
    }
  }, [])

  useEffect(() => {
    if (!minTimeDone || !isDataReady || isExiting) return
    const exitStart = window.setTimeout(() => {
      setIsExiting(true)
      onDone?.()
    }, 20)
    const unmountTimer = window.setTimeout(() => {
      setIsGone(true)
    }, 320)

    return () => {
      window.clearTimeout(exitStart)
      window.clearTimeout(unmountTimer)
    }
  }, [minTimeDone, isDataReady, isExiting, onDone])

  if (isGone) return null

  const currentSlide = slides[activeIndex % slides.length]

  return (
    <div
      aria-hidden={isExiting}
      className={`fixed inset-0 z-[90] flex flex-col items-center justify-center bg-[#000000] px-6 transition-opacity duration-250 ease-out ${
        isExiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div
        className={`flex flex-col items-center transition-[opacity,transform] duration-250 ease-out ${
          isExiting ? 'opacity-0 scale-[0.78]' : 'opacity-100 scale-100'
        }`}
      >
        {/* Subtle brand pill */}
        <div className="mb-4 flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold tracking-[-0.02em] text-[#FFFFFF]">
          <span className="text-[#FF4124]">
            <FlameEmberIcon size={12} active />
          </span>
          <span>outpost</span>
        </div>

        {/* Cycling portfolio preview reel */}
        <div className="w-[min(290px,calc(100vw-48px))]">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px] border-[4px] border-[#000000] bg-[#0B0B0B] outline-[1.5px] outline-[#FFFFFF]/25">
            {slides.map((slide, idx) => {
              const isActive = idx === activeIndex % slides.length
              return (
                <img
                  key={`${slide.src}-${idx}`}
                  src={slide.src}
                  alt=""
                  draggable={false}
                  className={`absolute inset-0 h-full w-full object-cover transition-[opacity,scale] duration-300 ease-out ${
                    isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04]'
                  }`}
                />
              )
            })}
          </div>

          {/* Domain label + hairline progress */}
          <div className="mt-3 flex items-center justify-between text-[11px] tracking-[-0.01em]">
            <span className="truncate text-[#FFFFFF]/70">{currentSlide?.label}</span>
            <span className="tabular-nums font-medium text-[#FFFFFF]/85">
              {String(progress).padStart(2, '0')}%
            </span>
          </div>

          <div className="mt-2 h-[2px] w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#FF4124] transition-[width] duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
