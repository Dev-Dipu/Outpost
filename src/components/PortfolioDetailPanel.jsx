import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight, Check, Flame, PaperPlaneRight, X } from '@phosphor-icons/react'

const MAX_APPRECIATIONS = 5
const HANDLE_STORAGE_KEY = 'outpost_device_handle'
const HANDLE_NAMES = [
  'nova',
  'kuro',
  'zeno',
  'mira',
  'kael',
  'lyra',
  'soren',
  'nyx',
  'ryo',
  'tara',
  'axel',
  'vexo',
]

function getDeviceHandle() {
  try {
    const saved = localStorage.getItem(HANDLE_STORAGE_KEY)
    if (saved) return saved
    const name = HANDLE_NAMES[Math.floor(Math.random() * HANDLE_NAMES.length)]
    const num = Math.floor(10 + Math.random() * 90)
    const handle = `@${name}${num}`
    localStorage.setItem(HANDLE_STORAGE_KEY, handle)
    return handle
  } catch {
    return '@guest'
  }
}

export function PortfolioDetailPanel({
  portfolio,
  isOpen,
  onClose,
  appreciatedIds,
  onAppreciate,
  comments,
  onAddComment,
}) {
  const panelRef = useRef(null)
  const hasMountedRef = useRef(false)
  const [deviceHandle] = useState(getDeviceHandle)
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
  const remainingCount = Math.max(0, MAX_APPRECIATIONS - usedCount)
  const isLimitReached = !isAppreciated && remainingCount === 0
  const totalAppreciations = portfolio
    ? portfolio.baseAppreciations + (isAppreciated ? 1 : 0)
    : 0

  const handleCommentSubmit = (e) => {
    e.preventDefault()
    if (!portfolio || !commentInput.trim()) return

    const timeLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

    onAddComment(portfolio.id, {
      id: `${Date.now()}`,
      handle: deviceHandle,
      text: commentInput.trim(),
      time: timeLabel,
      isOwn: true,
    })
    setCommentInput('')
  }

  return (
    <aside
      ref={panelRef}
      aria-label="Portfolio Details"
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
          aria-label="Close portfolio details"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF]"
        >
          <X size={16} weight="regular" aria-hidden="true" />
        </button>
      </div>

      {portfolio && (
        <>
          {/* Header */}
          <div className="mt-6 mb-4 flex items-baseline justify-between gap-4">
            <div>
              <h2 className="text-[28px] font-semibold leading-tight tracking-[-0.03em] text-[#000000]">
                {portfolio.label}
              </h2>
              <p className="mt-0.5 text-[13px] font-normal text-[#000000]/65">
                by {portfolio.creator}
              </p>
            </div>
          </div>

          {/* Rectangle Portfolio Preview */}
          <div className="h-[240px] w-full shrink-0 overflow-hidden border-[4px] border-[#000000] bg-[#000000] sm:h-[260px]">
            <img
              src={portfolio.src}
              alt={portfolio.alt}
              draggable={false}
              className="block h-full w-full object-cover"
            />
          </div>

          {/* Appreciations Count + Redirect Link */}
          <div className="mt-4 flex items-center justify-between border-b border-[#000000]/10 pb-4">
            <div className="flex items-center gap-1.5 text-[14px] font-semibold tabular-nums text-[#000000]">
              <Flame size={16} weight="fill" className="text-[#FF4124]" aria-hidden="true" />
              <span>{totalAppreciations} appreciations</span>
            </div>

            <a
              href={portfolio.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[13px] font-medium text-[#000000] underline underline-offset-4 hover:text-[#FF4124]"
            >
              <span>{portfolio.label}</span>
              <ArrowUpRight size={14} weight="regular" aria-hidden="true" />
            </a>
          </div>

          {/* Appreciate Action + 5-Limit Indicator */}
          <div className="mt-4 flex items-center justify-between gap-4 border-b border-[#000000]/10 pb-5">
            <button
              type="button"
              disabled={isLimitReached}
              onClick={() => onAppreciate(portfolio.id)}
              title={isAppreciated ? 'Click to remove appreciation' : undefined}
              className={`flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium tracking-[-0.01em] ${
                isAppreciated
                  ? 'cursor-pointer bg-[#000000] text-[#FFFFFF]'
                  : isLimitReached
                    ? 'cursor-not-allowed bg-[#000000]/10 text-[#000000]/40'
                    : 'cursor-pointer bg-[#FF4124] text-[#FFFFFF]'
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
                  <Flame size={14} weight="regular" aria-hidden="true" />
                  <span>Appreciate</span>
                </>
              )}
            </button>

            <span className="text-[12px] font-normal tabular-nums text-[#000000]/65">
              {remainingCount} of {MAX_APPRECIATIONS} appreciations left
            </span>
          </div>

          {/* Comments Section - Chat Style */}
          <div className="mt-5 flex flex-1 flex-col">
            <h3 className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/75">
              Comments ({comments.length})
            </h3>

            <ul className="mt-3 flex flex-col gap-3">
              {comments.map((comment) => {
                const isOwn = Boolean(comment.isOwn)
                return (
                  <li
                    key={comment.id}
                    className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}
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
            <form onSubmit={handleCommentSubmit} className="mt-auto pt-4">
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  required
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder={`Comment as ${deviceHandle}...`}
                  aria-label="Comment"
                  className="min-w-0 flex-1 border-b border-[#000000]/20 bg-transparent pb-1.5 text-[13px] text-[#000000] placeholder:text-[#000000]/35 focus:border-[#000000] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Post comment"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF]"
                >
                  <PaperPlaneRight size={14} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </>
      )}
    </aside>
  )
}
