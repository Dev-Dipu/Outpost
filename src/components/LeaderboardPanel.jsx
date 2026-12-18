import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { X } from '@phosphor-icons/react'
import portfolio1 from '../../assets/Img/portfolio1.png'
import portfolio3 from '../../assets/Img/portfolio3.png'
import portfolio4 from '../../assets/Img/portfolio4.png'
import portfolio5 from '../../assets/Img/portfolio5.png'
import portfolio6 from '../../assets/Img/portfolio6.png'

const LEADERBOARD_DATA = [
  { rank: '01', name: 'Marcus', domain: 'kreo1st.app', appreciations: 240, avatar: portfolio6 },
  { rank: '02', name: 'Alex', domain: 'Speedformula.io', appreciations: 182, avatar: portfolio5 },
  { rank: '03', name: 'Sarah', domain: 'recent.design', appreciations: 156, avatar: portfolio1 },
  { rank: '04', name: 'Daniel', domain: null, appreciations: 132, avatar: portfolio5 },
  { rank: '05', name: 'Chris', domain: null, appreciations: 119, avatar: portfolio3 },
  { rank: '06', name: 'Jordan', domain: null, appreciations: 98, avatar: portfolio6 },
  { rank: '07', name: 'Taylor', domain: null, appreciations: 86, avatar: portfolio4 },
  { rank: '08', name: 'Sam', domain: null, appreciations: 72, avatar: portfolio6 },
  { rank: '09', name: 'Ryan', domain: null, appreciations: 64, avatar: portfolio5 },
  { rank: '10', name: 'Jamie', domain: null, appreciations: 51, avatar: portfolio1 },
]

export function LeaderboardPanel({ isOpen, onClose }) {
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
      className={`fixed top-5 right-5 bottom-5 left-5 z-[60] flex flex-col overflow-y-auto bg-[#FFFFFF] px-6 py-6 text-[#000000] select-text cursor-default sm:left-auto sm:w-[480px] sm:px-8 md:w-[540px] lg:w-[43vw] ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-[#000000] px-2.5 py-1 text-[10px] font-medium leading-none text-[#FFFFFF]">
          #Suiii
        </span>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close leaderboard"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF]"
        >
          <X size={16} weight="regular" aria-hidden="true" />
        </button>
      </div>

      {/* Heading */}
      <div className="mt-7 mb-5">
        <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.03em] text-[#000000]">
          Leaderboard
        </h2>
        <p className="mt-1 text-[13px] font-normal text-[#000000]/70">
          Top 10 most appreciated creators of all time
        </p>
      </div>

      {/* Table Header */}
      <div className="flex items-center justify-between border-b border-[#000000]/10 pb-2.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/80">
        <span className="pl-2">#</span>
        <span>APPRECIATIONS</span>
      </div>

      {/* Rows */}
      <ul className="divide-y divide-[#000000]/10">
        {LEADERBOARD_DATA.map((item) => (
          <li
            key={item.rank}
            className="flex items-center justify-between py-3"
          >
            <div className="flex items-center gap-4">
              <span className="w-6 text-[13px] font-semibold tabular-nums text-[#000000]">
                {item.rank}
              </span>

              <img
                src={item.avatar}
                alt={item.name}
                draggable={false}
                className="h-9 w-9 rounded-[2px] bg-[#000000]/5 object-cover object-top"
              />

              <div className="flex flex-col">
                <span className="text-[15px] font-medium leading-snug tracking-[-0.01em] text-[#000000]">
                  {item.name}
                </span>
                {item.domain && (
                  <span className="text-[12px] font-normal leading-snug text-[#000000]/75">
                    {item.domain}
                  </span>
                )}
              </div>
            </div>

            <span className="text-[14px] font-semibold tabular-nums text-[#000000]">
              {item.appreciations}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
