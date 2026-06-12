import { create } from 'zustand'

const POMODORO_SECONDS = 25 * 60

export const useTimerStore = create((set, get) => ({
  isRunning: false,
  seconds: POMODORO_SECONDS,
  totalSeconds: POMODORO_SECONDS,
  sessions: 0,
  todayPoints: 0,
  onComplete: null,

  startTimer: () => set({ isRunning: true }),

  pauseTimer: () => set({ isRunning: false }),

  resetTimer: () => set({ isRunning: false, seconds: POMODORO_SECONDS }),

  setOnComplete: (cb) => set({ onComplete: cb }),

  tick: () => {
    const { seconds, sessions, todayPoints, onComplete } = get()
    if (seconds <= 1) {
      set({
        isRunning: false,
        seconds: POMODORO_SECONDS,
        sessions: sessions + 1,
        todayPoints: todayPoints + 50
      })
      if (onComplete) onComplete()
    } else {
      set({ seconds: seconds - 1 })
    }
  }
}))
