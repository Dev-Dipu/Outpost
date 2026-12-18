'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, Lock, X } from '@phosphor-icons/react'
import { OutpostBrandBadge } from '@/components/OutpostBrandBadge'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'
import { GrainyShaderBackground } from '@/components/GrainyShaderBackground'
import {
  SubmitStepVisual,
  extractDomainLabel,
} from '@/components/SubmitStepVisual'
import { apiFetch } from '@/lib/clientIdentity'

const INITIAL_FORM = {
  name: '',
  email: '',
  portfolioUrl: '',
  social: '',
}

const TOTAL_STEPS = 5

function checkValidEmail(value) {
  const trimmed = (value || '').trim()
  return trimmed.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)
}

function checkValidUrl(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return false
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    const parsed = new URL(withProto)
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    )
  } catch {
    return false
  }
}

function normalizeUrlForCompare(value) {
  const trimmed = (value || '').trim()
  if (!trimmed) return ''
  const withProto = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`
  try {
    return new URL(withProto).toString().replace(/\/$/, '')
  } catch {
    return trimmed
  }
}

export function SubmitPortfolioPanel({
  isOpen,
  onClose,
  submittedData = null,
  onSubmitPortfolio,
  userHandle = '@guest',
}) {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(INITIAL_FORM)
  const [fieldError, setFieldError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [pulseKey, setPulseKey] = useState(0)

  const [previewState, setPreviewState] = useState({
    urlKey: '',
    previewId: null,
    previewUrl: '',
    status: 'idle',
    error: '',
  })

  const inputRef = useRef(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5 })
  const shaderInteractionRef = useRef({
    panX: 0,
    panY: 0,
    velX: 0,
    velY: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    dragging: false,
    introActive: false,
  })
  const previewSeqRef = useRef(0)

  useEffect(() => {
    shaderInteractionRef.current.introActive = isOpen
    if (!isOpen) {
      shaderInteractionRef.current.velX = 0
      shaderInteractionRef.current.velY = 0
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  useEffect(() => {
    if (!isOpen || submittedData || step >= 4) return
    const timer = window.setTimeout(() => {
      inputRef.current?.focus()
    }, 120)
    return () => window.clearTimeout(timer)
  }, [isOpen, step, submittedData])

  const isValidEmail = checkValidEmail(form.email)
  const isValidUrl = checkValidUrl(form.portfolioUrl)
  const normalizedUrl = normalizeUrlForCompare(form.portfolioUrl)

  const triggerLiveCapture = useCallback(async (rawUrl, key) => {
    const seq = ++previewSeqRef.current
    setPreviewState({
      urlKey: key,
      previewId: null,
      previewUrl: '',
      status: 'loading',
      error: '',
    })

    try {
      const res = await apiFetch('/api/preview', {
        method: 'POST',
        body: JSON.stringify({ portfolioUrl: rawUrl }),
      })
      if (seq !== previewSeqRef.current) return
      setPreviewState({
        urlKey: key,
        previewId: res.previewId || null,
        previewUrl: res.previewUrl || '',
        status: res.fallback ? 'fallback' : 'ready',
        error: '',
      })
    } catch (err) {
      if (seq !== previewSeqRef.current) return
      setPreviewState({
        urlKey: key,
        previewId: null,
        previewUrl: '',
        status: 'error',
        error: err.message || 'Could not capture live preview.',
      })
    }
  }, [])

  useEffect(() => {
    if (!isOpen || submittedData || !isValidUrl || step < 2) return
    if (
      previewState.urlKey === normalizedUrl &&
      (previewState.status === 'ready' ||
        previewState.status === 'loading' ||
        previewState.status === 'fallback')
    ) {
      return
    }

    const timer = window.setTimeout(() => {
      void triggerLiveCapture(form.portfolioUrl, normalizedUrl)
    }, 700)

    return () => window.clearTimeout(timer)
  }, [
    isOpen,
    submittedData,
    isValidUrl,
    step,
    form.portfolioUrl,
    normalizedUrl,
    previewState.urlKey,
    previewState.status,
    triggerLiveCapture,
  ])

  const handlePointerMove = (e) => {
    const nx = e.clientX / Math.max(window.innerWidth, 1)
    const ny = 1 - e.clientY / Math.max(window.innerHeight, 1)
    pointerRef.current.x = nx
    pointerRef.current.y = ny

    const shader = shaderInteractionRef.current
    shader.pointerX = nx
    shader.pointerY = ny
    shader.panX = (nx - 0.5) * 90
    shader.panY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 90
  }

  const updateField = (field) => (e) => {
    const value = e.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
    setFieldError('')
    setPulseKey((k) => k + 1)
    if (field === 'portfolioUrl') {
      const nextKey = normalizeUrlForCompare(value)
      if (nextKey !== previewState.urlKey) {
        setPreviewState({
          urlKey: '',
          previewId: null,
          previewUrl: '',
          status: 'idle',
          error: '',
        })
      }
    }
  }

  const goToStep = (nextStep) => {
    setFieldError('')
    setStep(nextStep)
    setPulseKey((k) => k + 1)
  }

  const handleNext = (e) => {
    e?.preventDefault()
    if (step === 0) {
      if (!form.name.trim()) {
        setFieldError('Enter the name you want credited on the board.')
        return
      }
      goToStep(1)
      return
    }
    if (step === 1) {
      if (!isValidEmail) {
        setFieldError('Enter a valid email so we can reach you privately.')
        return
      }
      goToStep(2)
      return
    }
    if (step === 2) {
      if (!isValidUrl) {
        setFieldError('Enter a valid live URL (e.g. https://yoursite.com).')
        return
      }
      if (previewState.urlKey !== normalizedUrl && previewState.status === 'idle') {
        void triggerLiveCapture(form.portfolioUrl, normalizedUrl)
      }
      goToStep(3)
      return
    }
    if (step === 3) {
      goToStep(4)
    }
  }

  const handleFinalSubmit = async () => {
    if (submittedData || isSubmitting) return
    setIsSubmitting(true)
    setFieldError('')
    try {
      await onSubmitPortfolio({
        name: form.name.trim(),
        email: form.email.trim(),
        portfolioUrl: form.portfolioUrl.trim(),
        social: form.social.trim(),
        previewId:
          previewState.urlKey === normalizedUrl ? previewState.previewId : null,
      })
      setForm(INITIAL_FORM)
      setPreviewState({
        urlKey: '',
        previewId: null,
        previewUrl: '',
        status: 'idle',
        error: '',
      })
      setStep(0)
      setPulseKey((k) => k + 1)
    } catch (err) {
      setFieldError(err.message || 'Could not submit portfolio. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const emailPrefix = form.email.trim().split('@')[0]
  const domainLabel = extractDomainLabel(form.portfolioUrl)

  const stepConfig = [
    {
      hint: "Use the name you'd like the gallery to credit.",
      headline: form.name.trim() || 'your name',
      placeholder: 'Your name',
      type: 'text',
      field: 'name',
      cta: "that's me",
      autoComplete: 'name',
    },
    {
      hint: 'Private channel for winner updates — never shown publicly.',
      headline: emailPrefix || 'your email',
      placeholder: 'you@domain.com',
      type: 'email',
      field: 'email',
      cta: 'lock email',
      autoComplete: 'email',
    },
    {
      hint: 'Drop your live URL — we capture your real first hero screen.',
      headline: domainLabel || 'your work',
      placeholder: 'https://yourportfolio.com',
      type: 'text',
      field: 'portfolioUrl',
      cta: 'preview hero',
      autoComplete: 'url',
    },
    {
      hint: 'Where people can follow your work (optional).',
      headline: form.social.trim() || 'your social',
      placeholder: 'https://x.com/handle or @handle',
      type: 'text',
      field: 'social',
      cta: 'review work',
      autoComplete: 'off',
    },
  ]

  const currentCfg = stepConfig[step] || stepConfig[0]
  const activeVisualForm = submittedData
    ? {
        name: submittedData.name,
        email: submittedData.email || '',
        portfolioUrl: submittedData.portfolioUrl,
        social: submittedData.social || '',
      }
    : form

  const activePreviewUrl = submittedData
    ? submittedData.previewUrl || ''
    : previewState.urlKey === normalizedUrl
      ? previewState.previewUrl
      : ''

  return (
    <section
      aria-label="Submit Portfolio"
      aria-hidden={!isOpen}
      onPointerMove={handlePointerMove}
      className={`fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#000000] text-[#FFFFFF] transition-[opacity,scale,transform] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isOpen
          ? 'pointer-events-auto opacity-100 scale-100'
          : 'pointer-events-none opacity-0 scale-[1.015]'
      }`}
    >
      {/* Unified Outpost Grainy Silk Shader Backdrop */}
      <GrainyShaderBackground
        interactionRef={shaderInteractionRef}
        isActive={isOpen}
      />

      {/* Top Segmented Progress Bar */}
      <div className="relative z-10 w-full px-4 pt-3 sm:px-8 sm:pt-4">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {Array.from({ length: TOTAL_STEPS }).map((_, idx) => {
            const isActive = submittedData ? true : idx <= step
            const isClickable = !submittedData && idx < step
            return (
              <button
                key={idx}
                type="button"
                disabled={!isClickable}
                onClick={() => isClickable && goToStep(idx)}
                aria-label={`Step ${idx + 1}`}
                className={`h-[2.5px] w-full rounded-full transition-colors duration-300 ${
                  isActive ? 'bg-[#FF4124]' : 'bg-white/15'
                } ${isClickable ? 'cursor-pointer hover:bg-[#FF634B]' : 'cursor-default'}`}
              />
            )
          })}
        </div>

        {/* Top Header */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <OutpostBrandBadge />
            <span className="text-[11px] font-medium tabular-nums tracking-[0.04em] text-white/45">
              {submittedData
                ? 'PASS LOCKED'
                : `${String(step + 1).padStart(2, '0')} / 0${TOTAL_STEPS}`}
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close submit portfolio"
            className="group flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-[#FFFFFF] transition-all duration-200 hover:border-[#FF4124] hover:bg-[#FF4124] active:scale-95"
          >
            <X
              size={15}
              weight="regular"
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:rotate-90"
            />
          </button>
        </div>
      </div>

      {/* Main Content Stage */}
      <div className="panel-scroll-dark relative z-10 flex flex-1 items-center overflow-y-auto px-5 py-6 sm:px-10 md:px-14">
        <div className="mx-auto grid w-full max-w-[1060px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Interactive Column */}
          <div className="lg:col-span-7">
            {submittedData ? (
              <div className="animate-submit-step">
                <p className="text-[13px] font-normal leading-relaxed tracking-[-0.01em] text-[#FFFFFF]/55 sm:text-[14px]">
                  Your portfolio is officially dropped on the board.
                </p>

                <h2 className="mt-2 text-[38px] font-semibold leading-[1.02] tracking-[-0.04em] text-[#FFFFFF] sm:text-[54px]">
                  <span>work submitted</span>
                  <span className="text-[#FF4124]">.</span>
                </h2>

                <div className="mt-7 max-w-[460px] divide-y divide-white/10 rounded-[12px] border border-white/12 bg-[#000000]/40 px-5 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <span className="text-white/45">Creator</span>
                    <span className="truncate font-medium text-[#FFFFFF]">
                      {submittedData.name}
                    </span>
                  </div>
                  {submittedData.email && (
                    <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                      <span className="text-white/45">Email (private)</span>
                      <span className="truncate font-medium text-[#FFFFFF]">
                        {submittedData.email}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <span className="text-white/45">Portfolio</span>
                    <span className="truncate font-medium text-[#FFFFFF]">
                      {submittedData.portfolioUrl}
                    </span>
                  </div>
                  {submittedData.social && (
                    <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                      <span className="text-white/45">Social</span>
                      <span className="truncate font-medium text-[#FFFFFF]">
                        {submittedData.social}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FFFFFF] px-6 py-3 text-[13px] font-medium tracking-[-0.01em] text-[#000000] transition-all duration-200 hover:bg-[#F0F0F0] active:scale-[0.97]"
                  >
                    <span>View on Canvas</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 text-[12px] text-white/55">
                    <Lock size={13} weight="regular" aria-hidden="true" />
                    <span>1 portfolio limit reached</span>
                  </span>
                </div>
              </div>
            ) : step < 4 ? (
              <form key={step} onSubmit={handleNext} className="animate-submit-step">
                <p className="text-[13px] font-normal leading-relaxed tracking-[-0.01em] text-[#FFFFFF]/55 sm:text-[14px]">
                  {currentCfg.hint}
                </p>

                <h2 className="mt-2 truncate text-[38px] font-semibold leading-[1.04] tracking-[-0.04em] text-[#FFFFFF] sm:text-[54px]">
                  <span>{currentCfg.headline}</span>
                  <span className="text-[#FF4124]">.</span>
                </h2>

                <label
                  htmlFor={`submit-step-${step}`}
                  className="mt-7 flex w-full max-w-[460px] cursor-text items-center gap-2 rounded-full border border-white/15 bg-[#000000]/45 p-1.5 pl-5 backdrop-blur-md transition-colors duration-200 focus-within:border-[#FF4124]/80"
                >
                  <input
                    ref={inputRef}
                    id={`submit-step-${step}`}
                    type={currentCfg.type}
                    autoComplete={currentCfg.autoComplete}
                    value={form[currentCfg.field]}
                    onChange={updateField(currentCfg.field)}
                    placeholder={currentCfg.placeholder}
                    className="submit-input-dark min-w-0 flex-1 bg-transparent text-[14px] font-medium text-[#FFFFFF] placeholder:text-white/30 focus:outline-none sm:text-[15px]"
                  />

                  <button
                    type="submit"
                    className="shrink-0 cursor-pointer rounded-full bg-[#FF4124] px-4 py-2.5 text-[12px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-all duration-200 hover:bg-[#EA381C] active:scale-[0.97] sm:px-5 sm:text-[13px]"
                  >
                    {currentCfg.cta}
                  </button>
                </label>

                {fieldError && (
                  <p className="mt-3 text-[12px] font-medium text-[#FF4124]">
                    {fieldError}
                  </p>
                )}

                {step === 2 &&
                  isValidUrl &&
                  (previewState.status === 'fallback' ||
                    previewState.status === 'error') &&
                  !fieldError && (
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-[12px] text-white/55">
                      <span>
                        {previewState.error ||
                          'Live screenshot unavailable — blended fallback card is ready.'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          triggerLiveCapture(form.portfolioUrl, normalizedUrl)
                        }
                        className="cursor-pointer font-medium text-[#FF4124] underline-offset-2 hover:underline"
                      >
                        retry capture
                      </button>
                    </div>
                  )}

                <div className="mt-6 flex items-center gap-3">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={() => goToStep(step - 1)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-[12px] font-medium text-white/75 transition-colors duration-200 hover:border-white/30 hover:text-[#FFFFFF]"
                    >
                      <ArrowLeft size={12} weight="regular" aria-hidden="true" />
                      <span>back</span>
                    </button>
                  )}

                  {step === 3 && (
                    <button
                      type="button"
                      onClick={() => goToStep(4)}
                      className="cursor-pointer rounded-full px-3 py-2 text-[12px] font-medium text-white/45 transition-colors duration-200 hover:text-[#FFFFFF]"
                    >
                      skip for now
                    </button>
                  )}
                </div>
              </form>
            ) : (
              /* Step 5: Outpost Blended Confirmation & Launch Screen */
              <div className="animate-submit-step">
                <p className="text-[13px] font-normal leading-relaxed tracking-[-0.01em] text-[#FFFFFF]/55 sm:text-[14px]">
                  Everything looks sharp. Ready to drop on Outpost?
                </p>

                <h2 className="mt-2 text-[36px] font-semibold leading-[1.04] tracking-[-0.04em] text-[#FFFFFF] sm:text-[50px]">
                  <span>confirm &amp; drop</span>
                  <span className="text-[#FF4124]">.</span>
                </h2>

                <div className="mt-6 max-w-[480px] divide-y divide-white/[0.08] rounded-[12px] border border-white/12 bg-[#000000]/40 px-5 backdrop-blur-md">
                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/40">
                        01 · Name
                      </p>
                      <p className="mt-0.5 truncate font-medium text-[#FFFFFF]">
                        {form.name.trim()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(0)}
                      className="shrink-0 cursor-pointer text-[11px] font-medium text-white/45 transition-colors hover:text-[#FF4124]"
                    >
                      edit
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/40">
                        02 · Email (Private)
                      </p>
                      <p className="mt-0.5 truncate font-medium text-[#FFFFFF]">
                        {form.email.trim()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(1)}
                      className="shrink-0 cursor-pointer text-[11px] font-medium text-white/45 transition-colors hover:text-[#FF4124]"
                    >
                      edit
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/40">
                        03 · Portfolio
                      </p>
                      <p className="mt-0.5 truncate font-medium text-[#FFFFFF]">
                        {form.portfolioUrl.trim()}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(2)}
                      className="shrink-0 cursor-pointer text-[11px] font-medium text-white/45 transition-colors hover:text-[#FF4124]"
                    >
                      edit
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 py-3.5 text-[13px]">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-white/40">
                        04 · Social
                      </p>
                      <p className="mt-0.5 truncate font-medium text-white/80">
                        {form.social.trim() || 'Not provided'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => goToStep(3)}
                      className="shrink-0 cursor-pointer text-[11px] font-medium text-white/45 transition-colors hover:text-[#FF4124]"
                    >
                      edit
                    </button>
                  </div>
                </div>

                {fieldError && (
                  <p className="mt-3 text-[12px] font-medium text-[#FF4124]">
                    {fieldError}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleFinalSubmit}
                    className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#FF4124] px-6 py-3.5 text-[13px] font-medium tracking-[-0.01em] text-[#FFFFFF] transition-all duration-200 hover:bg-[#EA381C] active:scale-[0.97] disabled:opacity-60"
                  >
                    <FlameEmberIcon size={14} active={!isSubmitting} />
                    <span>
                      {isSubmitting ? 'Capturing & Dropping...' : 'Drop on Outpost'}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => goToStep(3)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-4 py-3 text-[12px] font-medium text-white/75 transition-colors duration-200 hover:border-white/30 hover:text-[#FFFFFF]"
                  >
                    <ArrowLeft size={12} weight="regular" aria-hidden="true" />
                    <span>back</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Interactive 3D Visual Prop Column */}
          <div className="lg:col-span-5">
            <SubmitStepVisual
              stepIndex={step}
              form={activeVisualForm}
              isValidEmail={isValidEmail}
              isValidUrl={isValidUrl}
              previewUrl={activePreviewUrl}
              previewStatus={previewState.status}
              userHandle={userHandle}
              pulseKey={pulseKey}
              pointerRef={pointerRef}
              isSubmitted={Boolean(submittedData)}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
