import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ArrowUpRight, Check, Lock, X } from '@phosphor-icons/react'

const INITIAL_FORM = {
  name: '',
  portfolioUrl: '',
  social: '',
}

const SUBMISSION_STORAGE_KEY = 'outpost_submitted_portfolio'
const SUBMISSION_COOKIE_KEY = 'outpost_device_submitted'

function getDeviceFingerprint() {
  const parts = [
    navigator.userAgent || '',
    navigator.language || '',
    `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || '',
  ]
  return btoa(unescape(encodeURIComponent(parts.join('|')))).slice(0, 24)
}

function loadSavedSubmission() {
  try {
    const raw = localStorage.getItem(SUBMISSION_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && parsed.portfolioUrl) return parsed
    }
    const hasCookie = document.cookie
      .split('; ')
      .some((row) => row.startsWith(`${SUBMISSION_COOKIE_KEY}=1`))
    if (hasCookie) {
      return {
        name: 'Creator',
        portfolioUrl: 'Already submitted from this device',
        social: '',
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return null
}

function persistSubmission(data) {
  try {
    localStorage.setItem(SUBMISSION_STORAGE_KEY, JSON.stringify(data))
    document.cookie = `${SUBMISSION_COOKIE_KEY}=1; max-age=31536000; path=/; SameSite=Lax`
  } catch {
    // Ignore storage write errors
  }
}

export function SubmitPortfolioPanel({ isOpen, onClose }) {
  const panelRef = useRef(null)
  const hasMountedRef = useRef(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [submittedData, setSubmittedData] = useState(loadSavedSubmission)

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

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (submittedData) return
    if (!form.name.trim() || !form.portfolioUrl.trim()) return

    const payload = {
      name: form.name.trim(),
      portfolioUrl: form.portfolioUrl.trim(),
      social: form.social.trim(),
      deviceId: getDeviceFingerprint(),
      submittedAt: new Date().toISOString(),
    }

    persistSubmission(payload)
    setSubmittedData(payload)
    setForm(INITIAL_FORM)
  }

  return (
    <aside
      ref={panelRef}
      aria-label="Submit Portfolio"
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
          aria-label="Close submit portfolio"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF]"
        >
          <X size={16} weight="regular" aria-hidden="true" />
        </button>
      </div>

      {/* Heading */}
      <div className="mt-7 mb-8">
        <h2 className="text-[32px] font-semibold leading-tight tracking-[-0.03em] text-[#000000]">
          Submit Portfolio
        </h2>
        <p className="mt-1 text-[13px] font-normal text-[#000000]/70">
          One portfolio submission allowed per device
        </p>
      </div>

      {submittedData ? (
        <div className="flex flex-1 flex-col justify-between">
          <div className="border-t border-b border-[#000000]/10 py-6">
            <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#FF4124] text-[#FFFFFF]">
              <Check size={18} weight="bold" aria-hidden="true" />
            </div>
            <h3 className="text-[20px] font-semibold tracking-[-0.02em] text-[#000000]">
              Work submitted
            </h3>
            <p className="mt-1 text-[13px] text-[#000000]/70">
              Thanks {submittedData.name}, your device has already submitted 1
              portfolio.
            </p>

            <div className="mt-5 space-y-2 border-t border-[#000000]/10 pt-4 text-[13px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#000000]/55">Portfolio</span>
                <span className="truncate font-medium text-[#000000]">
                  {submittedData.portfolioUrl}
                </span>
              </div>
              {submittedData.social && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[#000000]/55">Social</span>
                  <span className="truncate font-medium text-[#000000]">
                    {submittedData.social}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#000000]/10 px-5 py-3.5 text-[13px] font-medium tracking-[-0.01em] text-[#000000]/60">
            <Lock size={14} weight="regular" aria-hidden="true" />
            <span>1 portfolio limit reached for this device</span>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col justify-between">
          <div className="space-y-6">
            {/* Name */}
            <div className="border-b border-[#000000]/15 pb-3 focus-within:border-[#000000]">
              <label
                htmlFor="submit-name"
                className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70"
              >
                Name
              </label>
              <input
                id="submit-name"
                type="text"
                required
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Marcus"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </div>

            {/* Portfolio Link */}
            <div className="border-b border-[#000000]/15 pb-3 focus-within:border-[#000000]">
              <label
                htmlFor="submit-portfolio-url"
                className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70"
              >
                Portfolio Link
              </label>
              <input
                id="submit-portfolio-url"
                type="url"
                required
                value={form.portfolioUrl}
                onChange={handleChange('portfolioUrl')}
                placeholder="https://kreo1st.app"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </div>

            {/* Social */}
            <div className="border-b border-[#000000]/15 pb-3 focus-within:border-[#000000]">
              <label
                htmlFor="submit-social"
                className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70"
              >
                Social (Instagram, LinkedIn, X, etc.)
              </label>
              <input
                id="submit-social"
                type="text"
                value={form.social}
                onChange={handleChange('social')}
                placeholder="https://x.com/username or @handle"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#FF4124] px-5 py-3.5 text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF]"
          >
            <span>Submit Your Work</span>
            <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
          </button>
        </form>
      )}
    </aside>
  )
}
