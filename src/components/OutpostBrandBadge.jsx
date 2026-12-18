'use client'

import { FlameEmberIcon } from '@/components/FlameEmberIcon'

export function OutpostBrandBadge() {
  return (
    <span className="group inline-flex items-center gap-1.5 rounded-full bg-[#000000] px-3 py-1.5 text-[11px] font-semibold leading-none tracking-[-0.02em] text-[#FFFFFF]">
      <span className="text-[#fff]">
        <FlameEmberIcon
          size={12}
          emberColor="#fff"
          glowColor="rgba(255, 65, 36, 0.75)"
        />
      </span>
      <span>outpost</span>
    </span>
  )
}
