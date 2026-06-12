import React, { useCallback } from 'react'
import { saveMemory } from '../systems/memorySystem'
import { usePetStore } from '../store/petStore'

const MOODS = [
  { key: 'happy',    emoji: '😊', label: 'Feliz'     },
  { key: 'neutral',  emoji: '😐', label: 'Neutral'   },
  { key: 'sad',      emoji: '😢', label: 'Triste'    },
  { key: 'stressed', emoji: '😰', label: 'Estresado' }
]

export function MoodCheckIn({ visible, onSelect }) {
  const setMood = usePetStore((s) => s.setMood)

  const handleSelect = useCallback(async (moodKey) => {
    const today = new Date().toDateString()
    localStorage.setItem('pixie_last_checkin', today)
    setMood(moodKey)

    try {
      await saveMemory({
        text: `El usuario se siente ${moodKey} hoy`,
        type: 'mood_checkin',
        mood: moodKey,
        tags: ['checkin', moodKey]
      })
    } catch (err) {
      console.warn('Failed to save mood memory:', err)
    }

    if (onSelect) onSelect(moodKey)
  }, [setMood, onSelect])

  if (!visible) return null

  return (
    <div className="mood-modal-overlay">
      <div className="mood-modal glass-panel">
        <h2>¿Cómo estás hoy?</h2>
        <p>
          Cuéntame cómo te sientes<br />
          para acompañarte mejor.
        </p>
        <div className="mood-buttons">
          {MOODS.map((mood) => (
            <button
              key={mood.key}
              className="mood-btn"
              onClick={() => handleSelect(mood.key)}
            >
              <span className="emoji">{mood.emoji}</span>
              {mood.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
