export const PET_STATES = {
  IDLE: 'idle',
  WALK: 'walk',
  SLEEP: 'sleep',
  HAPPY: 'happy',
  EAT: 'eat'
}

let lastWalkTime = 0
let nextWalkIn = 8000 + Math.random() * 7000

function walkInterval() {
  return 8000 + Math.random() * 7000
}

export function getNextState({ currentState, hour, lastInteraction, mood, energy, happiness }) {
  const now = Date.now()

  // Sleeping condition
  if ((hour >= 22 || hour < 6) && energy < 40) {
    return { state: PET_STATES.SLEEP, duration: 5000 }
  }

  // HAPPY expires after 3 seconds
  if (currentState === PET_STATES.HAPPY) {
    const elapsed = now - (lastInteraction || 0)
    if (elapsed > 3000) {
      return { state: PET_STATES.IDLE, duration: 2000 }
    }
    return { state: PET_STATES.HAPPY, duration: 500 }
  }

  // EAT expires after 3 seconds
  if (currentState === PET_STATES.EAT) {
    const elapsed = now - (lastInteraction || 0)
    if (elapsed > 3000) {
      return { state: PET_STATES.IDLE, duration: 2000 }
    }
    return { state: PET_STATES.EAT, duration: 500 }
  }

  // Random walk from IDLE
  if (currentState === PET_STATES.IDLE) {
    if (now - lastWalkTime > nextWalkIn) {
      lastWalkTime = now
      nextWalkIn = walkInterval()
      // Sad/stressed: stay idle more
      if (mood === 'stressed' || mood === 'sad') {
        return { state: PET_STATES.IDLE, duration: 3000 }
      }
      return { state: PET_STATES.WALK, duration: 4000 }
    }
  }

  // Walk expires
  if (currentState === PET_STATES.WALK) {
    if (now - lastWalkTime > 4000) {
      return { state: PET_STATES.IDLE, duration: 2000 }
    }
    return { state: PET_STATES.WALK, duration: 500 }
  }

  return { state: currentState, duration: 1000 }
}

export function getPetPosition({ state, time, screenW, screenH }) {
  const floorY = screenH * 0.72
  const centerX = screenW / 2

  switch (state) {
    case PET_STATES.WALK: {
      const period = 8000
      const t = (time % period) / period
      const minX = screenW * 0.2
      const maxX = screenW * 0.8
      const x = minX + (maxX - minX) * (0.5 + 0.5 * Math.sin(t * Math.PI * 2))
      return { x, y: floorY }
    }
    case PET_STATES.SLEEP: {
      return { x: centerX, y: floorY + 8 }
    }
    case PET_STATES.HAPPY: {
      const bounceY = floorY + Math.sin(time / 200) * 8
      return { x: centerX, y: bounceY }
    }
    case PET_STATES.EAT: {
      return { x: screenW * 0.35, y: floorY }
    }
    case PET_STATES.IDLE:
    default: {
      return { x: centerX, y: floorY }
    }
  }
}
