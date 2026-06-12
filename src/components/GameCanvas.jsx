import React, { useRef, useEffect, useCallback } from 'react'
import { useGameLoop } from '../hooks/useGameLoop'
import { useTimeSystem } from '../hooks/useTimeSystem'
import { drawBackground } from './BackgroundScene'
import { drawPet } from './PetSprite'
import { getPetPosition, getNextState } from '../systems/petBrain'
import { usePetStore } from '../store/petStore'

export function GameCanvas({ onPetTap }) {
  const canvasRef = useRef(null)
  const { palette, phase } = useTimeSystem()

  const petState    = usePetStore((s) => s.petState)
  const stage       = usePetStore((s) => s.stage)
  const mood        = usePetStore((s) => s.mood)
  const energy      = usePetStore((s) => s.energy)
  const lastInteraction = usePetStore((s) => s.lastInteraction)
  const setPetState = usePetStore((s) => s.setPetState)

  // Mutable refs so game-loop closure never goes stale
  const petPosRef       = useRef({ x: 0, y: 0 })
  const timeRef         = useRef(0)
  const stateUpdateRef  = useRef(0)
  const paletteRef      = useRef(palette)
  const phaseRef        = useRef(phase)
  const petStateRef     = useRef(petState)
  const stageRef        = useRef(stage)
  const moodRef         = useRef(mood)
  const energyRef       = useRef(energy)
  const lastInterRef    = useRef(lastInteraction)
  const setPetStateRef  = useRef(setPetState)

  useEffect(() => { paletteRef.current = palette },       [palette])
  useEffect(() => { phaseRef.current = phase },           [phase])
  useEffect(() => { petStateRef.current = petState },     [petState])
  useEffect(() => { stageRef.current = stage },           [stage])
  useEffect(() => { moodRef.current = mood },             [mood])
  useEffect(() => { energyRef.current = energy },         [energy])
  useEffect(() => { lastInterRef.current = lastInteraction }, [lastInteraction])
  useEffect(() => { setPetStateRef.current = setPetState },   [setPetState])

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      const maxW = 430
      const w = Math.min(window.innerWidth, maxW)
      const h = window.innerHeight
      canvas.width  = w
      canvas.height = h
      canvas.style.width  = w + 'px'
      canvas.style.height = h + 'px'
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  // Tap / touch handler
  const handleTap = useCallback((e) => {
    e.preventDefault()
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    let clientX, clientY

    if (e.changedTouches && e.changedTouches.length > 0) {
      clientX = e.changedTouches[0].clientX
      clientY = e.changedTouches[0].clientY
    } else if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX
      clientY = e.touches[0].clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    const tapX = clientX - rect.left
    const tapY = clientY - rect.top
    const { x: petX, y: petY } = petPosRef.current
    const dist = Math.sqrt((tapX - petX) ** 2 + (tapY - petY) ** 2)

    if (dist < 64 && onPetTap) {
      onPetTap()
    }
  }, [onPetTap])

  // Game loop — no React state updates inside
  useGameLoop((dt) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    timeRef.current       += dt
    stateUpdateRef.current += dt

    const currentState = petStateRef.current

    // State machine tick every 500 ms
    if (stateUpdateRef.current >= 500) {
      stateUpdateRef.current = 0
      const hour = new Date().getHours()
      const { state: nextState } = getNextState({
        currentState,
        hour,
        lastInteraction: lastInterRef.current,
        mood: moodRef.current,
        energy: energyRef.current,
        happiness: 80
      })
      if (nextState !== currentState) {
        petStateRef.current = nextState
        setPetStateRef.current(nextState)
      }
    }

    // Position
    const pos = getPetPosition({
      state: currentState,
      time:  timeRef.current,
      screenW: canvas.width,
      screenH: canvas.height
    })
    petPosRef.current = pos

    // Draw
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawBackground(ctx, canvas.width, canvas.height, paletteRef.current, phaseRef.current, timeRef.current)
    drawPet(ctx, pos.x, pos.y, currentState, timeRef.current, stageRef.current)
  })

  return (
    <canvas
      ref={canvasRef}
      style={{ display: 'block', margin: '0 auto', touchAction: 'none' }}
      onClick={handleTap}
      onTouchEnd={handleTap}
    />
  )
}
