'use client'

import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { Check, Lock, X } from '@phosphor-icons/react'
import { OutpostBrandBadge } from '@/components/OutpostBrandBadge'

const INITIAL_FORM = {
  name: '',
  portfolioUrl: '',
  social: '',
}

export function SubmitPortfolioPanel({
  isOpen,
  onClose,
  submittedData = null,
  onSubmitPortfolio,
}) {
  const panelRef = useRef(null)
  const hasMountedRef = useRef(false)
  const [form, setForm] = useState(INITIAL_FORM)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submittedData || isSubmitting) return
    if (!form.name.trim() || !form.portfolioUrl.trim()) return

    setIsSubmitting(true)
    setErrorMsg('')
    try {
      await onSubmitPortfolio({
        name: form.name.trim(),
        portfolioUrl: form.portfolioUrl.trim(),
        social: form.social.trim(),
      })
      setForm(INITIAL_FORM)
    } catch (err) {
      setErrorMsg(err.message || 'Could not submit portfolio. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <aside
      ref={panelRef}
      aria-label="Submit Portfolio"
      aria-hidden={!isOpen}
      className={`panel-scroll fixed top-3 right-3 bottom-3 left-3 z-[60] flex flex-col overflow-y-auto overflow-x-hidden rounded-[10px] bg-[#FFFFFF] px-4 py-4 text-[#000000] select-text cursor-default sm:top-5 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[460px] sm:px-8 sm:py-6 md:w-[520px] lg:w-[min(43vw,620px)] ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between">
        <OutpostBrandBadge />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close submit portfolio"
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
      <div className="mt-5 mb-6 sm:mt-7 sm:mb-8">
        <h2 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-[#000000] sm:text-[32px]">
          Submit Portfolio
        </h2>
        <p className="mt-1 text-[12px] font-normal text-[#000000]/70 sm:text-[13px]">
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
            <label
              htmlFor="submit-name"
              className="block cursor-text border-b border-[#000000]/15 pb-3 transition-colors duration-200 focus-within:border-[#000000]"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70">
                Name
              </span>
              <input
                id="submit-name"
                type="text"
                required
                value={form.name}
                onChange={handleChange('name')}
                placeholder="Marcus"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </label>

            {/* Portfolio Link */}
            <label
              htmlFor="submit-portfolio-url"
              className="block cursor-text border-b border-[#000000]/15 pb-3 transition-colors duration-200 focus-within:border-[#000000]"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70">
                Portfolio Link
              </span>
              <input
                id="submit-portfolio-url"
                type="url"
                required
                value={form.portfolioUrl}
                onChange={handleChange('portfolioUrl')}
                placeholder="https://kreo1st.app"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </label>

            {/* Social */}
            <label
              htmlFor="submit-social"
              className="block cursor-text border-b border-[#000000]/15 pb-3 transition-colors duration-200 focus-within:border-[#000000]"
            >
              <span className="block text-[10px] font-semibold uppercase tracking-[0.04em] text-[#000000]/70">
                Social (Instagram, LinkedIn, X, etc.)
              </span>
              <input
                id="submit-social"
                type="text"
                value={form.social}
                onChange={handleChange('social')}
                placeholder="https://x.com/username or @handle"
                className="mt-2 w-full bg-transparent text-[15px] font-medium text-[#000000] placeholder:text-[#000000]/30 focus:outline-none"
              />
            </label>

            {errorMsg && (
              <p className="text-[12px] font-medium text-[#FF4124]">{errorMsg}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="relative mt-8 flex w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-[#FF4124] px-5 py-3.5 text-[14px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-all duration-200 hover:bg-[#EA381C] active:scale-[0.985] disabled:opacity-60"
          >
            <span>{isSubmitting ? 'Submitting...' : 'Submit Your Work'}</span>
          </button>
        </form>
      )}
    </aside>
  )
}
