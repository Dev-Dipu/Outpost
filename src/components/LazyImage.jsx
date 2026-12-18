'use client'

import { useEffect, useRef, useState } from 'react'

export function LazyImage({
  src,
  alt,
  className = '',
  containerClassName = '',
  priority = false,
  tone = 'dark',
  draggable = false,
}) {
  const imgRef = useRef(null)
  const [loadedSrc, setLoadedSrc] = useState(null)
  const isLoaded = loadedSrc === src

  useEffect(() => {
    const node = imgRef.current
    if (!node) return
    if (node.complete && node.naturalWidth > 0) {
      queueMicrotask(() => setLoadedSrc(src))
    }
  }, [src])

  return (
    <div
      className={`relative isolate overflow-hidden ${containerClassName}`}
    >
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
        onError={() => setLoadedSrc(src)}
        className={`${className} will-change-[transform,scale] [backface-visibility:hidden] transition-[opacity,scale,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
