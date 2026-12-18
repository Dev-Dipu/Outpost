'use client'

import { useEffect, useRef, useState } from 'react'
import { FlameEmberIcon } from '@/components/FlameEmberIcon'

export function LazyImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  priority = false,
  tone = 'dark',
  draggable = false,
  fallbackLabel = '',
}) {
  const imgRef = useRef(null)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const [errorSrc, setErrorSrc] = useState(null)

  const hasValidSrc = Boolean(src) && errorSrc !== src
  const isLoaded = hasValidSrc && loadedSrc === src

  useEffect(() => {
    if (!hasValidSrc) return
    const node = imgRef.current
    if (!node) return
    if (node.complete && node.naturalWidth > 0) {
      queueMicrotask(() => setLoadedSrc(src))
    }
  }, [src, hasValidSrc])

  return (
    <div className={`relative isolate overflow-hidden ${containerClassName}`}>
      {!hasValidSrc ? (
        <div
          className={`flex h-full w-full flex-col items-center justify-center gap-1.5 px-3 text-center ${
            tone === 'light'
              ? 'bg-[#F2F2F2] text-[#000000]/65'
              : 'bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.06),transparent_65%)] bg-[#0A0A0A] text-[#FFFFFF]/70'
          }`}
        >
          <span className="text-[#FF4124]">
            <FlameEmberIcon size={tone === 'light' ? 12 : 15} />
          </span>
          {fallbackLabel && (
            <span className="max-w-full truncate text-[10px] font-medium tracking-[-0.01em]">
              {fallbackLabel}
            </span>
          )}
        </div>
      ) : (
        <>
          {!isLoaded && (
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                tone === 'light' ? 'shimmer-light' : 'shimmer-dark'
              }`}
            />
          )}
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            draggable={draggable}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={priority ? 'high' : 'auto'}
            onLoad={() => setLoadedSrc(src)}
            onError={() => setErrorSrc(src)}
            className={`${className} will-change-[transform,scale] [backface-visibility:hidden] transition-[opacity,scale,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
      )}
    </div>
  )
}
