import React, { useEffect, useRef, useState } from 'react'
import { usePetStore } from '../store/petStore'

const XP_THRESHOLDS = [0, 100, 300]
const PHASE_ICONS = { DAWN: '🌅', DAY: '☀️', DUSK: '🌇', NIGHT: '🌙' }

export function XPBar({ phase }) {
  const { name, level, xp } = usePetStore()
  const prevLevelRef = useRef(level)
  const [flashing, setFlashing] = useState(false)

  useEffect(() => {
    if (level > prevLevelRef.current) {
      setFlashing(true)
      const t = setTimeout(() => setFlashing(false), 700)
      prevLevelRef.current = level
      return () => clearTimeout(t)
    }
    prevLevelRef.current = level
  }, [level])

  const currentThreshold = XP_THRESHOLDS[level - 1] ?? 0
  const nextThreshold = level < 3 ? XP_THRESHOLDS[level] : XP_THRESHOLDS[XP_THRESHOLDS.length - 1]
  const progress = level >= 3
    ? 1
    : Math.min(1, (xp - currentThreshold) / Math.max(1, nextThreshold - currentThreshold))

  return (
    <div
      className={`xp-bar-container glass-panel${flashing ? ' level-flash' : ''}`}
      style={{ margin: '8px', borderRadius: 12 }}
    >
      <span className="xp-label" style={{ fontSize: 14 }}>
        {PHASE_ICONS[phase] || '☀️'}
      </span>
      <span className="xp-label" style={{ maxWidth: 72, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {name}
      </span>
      <span className="xp-label">Lv{level}</span>
      <div className="xp-bar-track">
        <div className="xp-bar-fill" style={{ width: `${progress * 100}%` }} />
      </div>
      <span className="xp-label">{xp}xp</span>
    </div>
  )
}
