export const PHASES = {
  DAWN: {
    name: 'DAWN',
    startHour: 5,
    endHour: 8,
    palette: {
      sky: '#FFD6A5',
      ground: '#FFF1E6',
      accent: '#E8A87C',
      wall: '#F5E6D3',
      floor: '#D4A574'
    }
  },
  DAY: {
    name: 'DAY',
    startHour: 8,
    endHour: 18,
    palette: {
      sky: '#B8D4E8',
      ground: '#E8F4E8',
      accent: '#A8D8B8',
      wall: '#EEF5FB',
      floor: '#C8A87A'
    }
  },
  DUSK: {
    name: 'DUSK',
    startHour: 18,
    endHour: 22,
    palette: {
      sky: '#C8A8D8',
      ground: '#F0D8C8',
      accent: '#E89898',
      wall: '#F5E0E0',
      floor: '#B8956A'
    }
  },
  NIGHT: {
    name: 'NIGHT',
    startHour: 22,
    endHour: 5,
    palette: {
      sky: '#2D3561',
      ground: '#1A1A2E',
      accent: '#7C6FA0',
      wall: '#252545',
      floor: '#1E1A35'
    }
  }
}

export function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 0, g: 0, b: 0 }
}

export function lerpColor(hex1, hex2, t) {
  const c1 = hexToRgb(hex1)
  const c2 = hexToRgb(hex2)
  const r = Math.round(c1.r + (c2.r - c1.r) * t)
  const g = Math.round(c1.g + (c2.g - c1.g) * t)
  const b = Math.round(c1.b + (c2.b - c1.b) * t)
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')
}

export function getDayPhase(hour) {
  if (hour >= 5 && hour < 8) return 'DAWN'
  if (hour >= 8 && hour < 18) return 'DAY'
  if (hour >= 18 && hour < 22) return 'DUSK'
  return 'NIGHT'
}

export function getCurrentPhase(date = new Date()) {
  const hour = date.getHours()
  const minute = date.getMinutes()
  const phaseName = getDayPhase(hour)
  const phase = PHASES[phaseName]

  const startHour = phase.startHour
  const endHour = phase.endHour

  let totalMinutes, elapsedMinutes
  if (phaseName === 'NIGHT') {
    // NIGHT spans 22:00 → 05:00 (7 hours)
    const durationHours = (24 - startHour) + endHour
    totalMinutes = durationHours * 60
    if (hour >= startHour) {
      elapsedMinutes = (hour - startHour) * 60 + minute
    } else {
      elapsedMinutes = (24 - startHour + hour) * 60 + minute
    }
  } else {
    totalMinutes = (endHour - startHour) * 60
    elapsedMinutes = (hour - startHour) * 60 + minute
  }

  const t = Math.max(0, Math.min(1, elapsedMinutes / totalMinutes))
  return { phase: phaseName, t }
}

function getNextPhaseName(phaseName) {
  const order = ['DAWN', 'DAY', 'DUSK', 'NIGHT']
  const idx = order.indexOf(phaseName)
  return order[(idx + 1) % order.length]
}

export function interpolatePalette(date = new Date()) {
  const { phase: phaseName, t } = getCurrentPhase(date)
  const currentPalette = PHASES[phaseName].palette
  const nextPalette = PHASES[getNextPhaseName(phaseName)].palette

  const lerped = {}
  for (const key of Object.keys(currentPalette)) {
    lerped[key] = lerpColor(currentPalette[key], nextPalette[key], t)
  }
  return lerped
}
