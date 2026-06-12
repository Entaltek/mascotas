import { useEffect, useRef } from 'react'

export function useGameLoop(callback) {
  const callbackRef = useRef(callback)
  const rafRef = useRef(null)
  const lastTimeRef = useRef(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  useEffect(() => {
    const loop = (timestamp) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp
      }
      const deltaTime = Math.min(timestamp - lastTimeRef.current, 100)
      lastTimeRef.current = timestamp
      callbackRef.current(deltaTime)
      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])
}
