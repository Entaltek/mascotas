import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const XP_THRESHOLDS = [0, 100, 300]

function calculateLevel(xp) {
  if (xp >= XP_THRESHOLDS[2]) return 3
  if (xp >= XP_THRESHOLDS[1]) return 2
  return 1
}

export const usePetStore = create(
  persist(
    (set) => ({
      name: 'Pixie',
      stage: 1,
      xp: 0,
      level: 1,
      mood: 'happy',
      energy: 100,
      happiness: 100,
      lastInteraction: Date.now(),
      petState: 'idle',
      dialogue: null,
      settings: { apiKey: '' },

      addXP: (amount) => set((state) => {
        const newXp = state.xp + amount
        const newLevel = calculateLevel(newXp)
        const newStage = newLevel
        return { xp: newXp, level: newLevel, stage: newStage }
      }),

      setMood: (mood) => set({ mood }),

      setPetState: (petState) => set({ petState }),

      setDialogue: (dialogue) => set({ dialogue }),

      setLastInteraction: (ts) => set({ lastInteraction: ts }),

      setApiKey: (apiKey) => {
        localStorage.setItem('pixie_anthropic_key', apiKey)
        set((state) => ({ settings: { ...state.settings, apiKey } }))
      },

      updateEnergy: (delta) => set((state) => ({
        energy: Math.max(0, Math.min(100, state.energy + delta))
      })),

      updateHappiness: (delta) => set((state) => ({
        happiness: Math.max(0, Math.min(100, state.happiness + delta))
      }))
    }),
    {
      name: 'pixie-store',
      partialize: (state) => ({
        name: state.name,
        stage: state.stage,
        xp: state.xp,
        level: state.level,
        mood: state.mood,
        energy: state.energy,
        happiness: state.happiness,
        lastInteraction: state.lastInteraction,
        settings: state.settings
      })
    }
  )
)
