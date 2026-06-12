import React, { useEffect, useState, useCallback } from 'react'
import { useTimerStore } from '../store/timerStore'
import { usePetStore } from '../store/petStore'
import { saveMemory } from '../systems/memorySystem'

function formatTime(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export function FocusTimer({ onComplete }) {
  const [collapsed, setCollapsed] = useState(true)
  const { isRunning, seconds, sessions, startTimer, pauseTimer, resetTimer, tick, setOnComplete } = useTimerStore()
  const { addXP, setPetState } = usePetStore()

  const handleComplete = useCallback(async () => {
    addXP(50)
    setPetState('happy')
    try {
      await saveMemory({
        text: 'Completé una sesión de enfoque de 25 minutos',
        type: 'focus_complete',
        tags: ['focus', 'pomodoro']
      })
    } catch (err) {
      console.warn('Failed to save focus memory:', err)
    }
    if (onComplete) onComplete()
  }, [addXP, setPetState, onComplete])

  useEffect(() => {
    setOnComplete(handleComplete)
  }, [handleComplete, setOnComplete])

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => tick(), 1000)
    return () => clearInterval(interval)
  }, [isRunning, tick])

  return (
    <div className={`timer-panel glass-panel${collapsed ? ' collapsed' : ''}`}>
      <div
        className="timer-tab"
        onClick={() => setCollapsed((c) => !c)}
        title={collapsed ? 'Abrir temporizador' : 'Cerrar temporizador'}
      >
        <div className="timer-tab-bar" />
      </div>
      <div className="timer-content">
        <div className={`timer-display${isRunning ? ' running' : ''}`}>
          {formatTime(seconds)}
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="timer-btn"
            onClick={isRunning ? pauseTimer : startTimer}
          >
            {isRunning ? '⏸ Pausa' : '▶ Iniciar'}
          </button>
          <button
            className="timer-btn"
            onClick={resetTimer}
            style={{ fontSize: '10px', padding: '10px 14px' }}
            title="Reiniciar"
          >
            ↺
          </button>
        </div>
        <div className="timer-sessions">
          Sesiones hoy: {sessions}
        </div>
      </div>
    </div>
  )
}
