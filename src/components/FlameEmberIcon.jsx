'use client'

import { useId } from 'react'

export function FlameEmberIcon({
  size = 14,
  active = false,
  burstKey = 0,
  emberColor = '#FFFFFF',
  glowColor = 'rgba(255, 190, 140, 0.95)',
}) {
  const clipId = useId()

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${
        active ? 'flame-active' : ''
      }`}
      aria-hidden="true"
    >
      {/* Subtle rising ambient flame wisps ("lapte") on hover */}
      <span
        className="flame-ember flame-ember-1 absolute -top-0.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full"
        style={{ backgroundColor: emberColor, boxShadow: `0 0 6px ${glowColor}` }}
      />
      <span
        className="flame-ember flame-ember-2 absolute -top-1 left-1/2 h-[3.5px] w-[2.5px] -translate-x-1/2 rounded-full"
        style={{ backgroundColor: glowColor, boxShadow: `0 0 6px ${glowColor}` }}
      />
      <span
        className="flame-ember flame-ember-3 absolute -top-0.5 left-1/2 h-[2.5px] w-[2.5px] -translate-x-1/2 rounded-full"
        style={{ backgroundColor: emberColor, boxShadow: `0 0 5px ${glowColor}` }}
      />

      {/* Click / appreciation burst embers */}
      {burstKey > 0 && (
        <span key={burstKey} className="pointer-events-none absolute inset-0">
          <span
            className="ember-burst-1 absolute top-0 left-1/2 h-[3.5px] w-[3.5px] -translate-x-1/2 rounded-full"
            style={{ backgroundColor: emberColor, boxShadow: `0 0 8px ${glowColor}` }}
          />
          <span
            className="ember-burst-2 absolute top-0 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full"
            style={{ backgroundColor: glowColor, boxShadow: `0 0 8px ${glowColor}` }}
          />
          <span
            className="ember-burst-3 absolute -top-0.5 left-1/2 h-[4px] w-[2.5px] -translate-x-1/2 rounded-full"
            style={{ backgroundColor: emberColor, boxShadow: `0 0 8px ${glowColor}` }}
          />
          <span
            className="ember-burst-4 absolute top-0.5 left-1/2 h-[3px] w-[3px] -translate-x-1/2 rounded-full"
            style={{ backgroundColor: glowColor, boxShadow: `0 0 6px ${glowColor}` }}
          />
        </span>
      )}

      <svg
        key={burstKey > 0 ? `pop-${burstKey}` : 'static'}
        width={size}
        height={size}
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`flame-icon-svg ${burstKey > 0 ? 'flame-pop' : ''}`}
      >
        <g clipPath={`url(#${clipId})`}>
          <path
            d="M6.15029 0.53004C6.08983 0.493924 6.02072 0.474854 5.95029 0.474854C5.87986 0.474854 5.81075 0.493924 5.75029 0.53004C5.70042 0.569554 5.66677 0.625984 5.65571 0.688644C5.64465 0.751303 5.65696 0.815843 5.69029 0.87004C6.92029 3.00004 7.18029 5.90004 5.50029 7.50004C4.85392 6.95686 4.34076 6.27265 4.00029 5.50004C3.37902 5.84509 2.86414 6.35374 2.51156 6.97076C2.15897 7.58779 1.98215 8.28961 2.00029 9.00004C2.02565 9.62632 2.17603 10.2412 2.44256 10.8085C2.7091 11.3758 3.08642 11.8841 3.55231 12.3034C4.0182 12.7227 4.56325 13.0445 5.1554 13.25C5.74754 13.4556 6.37481 13.5406 7.00029 13.5C10.2203 13.5 11.8903 11.5 12.0003 9.00004C12.1303 6.00004 10.0003 2.31004 6.15029 0.53004Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 9C9.5 9.53043 9.28929 10.0391 8.91421 10.4142C8.53914 10.7893 8.03043 11 7.5 11"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
        <defs>
          <clipPath id={clipId}>
            <rect width="14" height="14" fill="white" />
          </clipPath>
        </defs>
      </svg>
    </span>
  )
}
