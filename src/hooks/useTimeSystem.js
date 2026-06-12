import { useState, useEffect } from 'react'
import { getCurrentPhase, interpolatePalette } from '../systems/timeSystem'

export function useTimeSystem() {
  const [state, setState] = useState(() => {
    const { phase, t } = getCurrentPhase()
    const palette = interpolatePalette()
    const now = new Date()
    const dayProgress = (now.getHours() * 60 + now.getMinutes()) / (24 * 60)
    return { phase, t, palette, dayProgress }
  })

  useEffect(() => {
    const update = () => {
      const { phase, t } = getCurrentPhase()
      const palette = interpolatePalette()
      const now = new Date()
      const dayProgress = (now.getHours() * 60 + now.getMinutes()) / (24 * 60)
      setState({ phase, t, palette, dayProgress })
    }

    const interval = setInterval(update, 60000)
    return () => clearInterval(interval)
  }, [])

  return state
}
