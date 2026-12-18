'use client'

import { useEffect, useState } from 'react'

const TARGET_TIMESTAMP = new Date('2026-12-28T19:00:00+05:30').getTime()

function getTimeLeft() {
  const diff = Math.max(0, TARGET_TIMESTAMP - Date.now())
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return {
    ended: diff === 0,
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  }
}

export function AnnouncementCountdown() {
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    const update = () => setTimeLeft(getTimeLeft())
    queueMicrotask(update)
    const id = window.setInterval(update, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="pointer-events-none fixed bottom-3 left-1/2 z-40 max-w-[calc(100vw-24px)] -translate-x-1/2 sm:bottom-4">
      <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.06] bg-[#000000]/35 px-3 py-1 backdrop-blur-[4px] sm:gap-2.5 sm:px-3.5 sm:py-1.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-normal tracking-[-0.01em] text-[#FFFFFF]/45 sm:text-[11px]">
          <span className="h-1 w-1 rounded-full bg-[#FF4124]/80 sm:h-1.5 sm:w-1.5" />
          <span>Winner announces</span>
        </span>

        {timeLeft && (
          <>
            <span className="h-2.5 w-px bg-white/[0.08]" aria-hidden="true" />
            <span className="text-[10px] font-medium tabular-nums tracking-[0.01em] text-[#FFFFFF]/70 sm:text-[11px]">
              {timeLeft.ended
                ? 'Live now'
                : `${timeLeft.days}d : ${timeLeft.hours}h : ${timeLeft.minutes}m : ${timeLeft.seconds}s`}
            </span>
          </>
        )}
      </div>
    </div>
  )
}
