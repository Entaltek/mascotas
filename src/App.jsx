import React, { useState, useEffect, useCallback } from 'react'
import { GameCanvas } from './components/GameCanvas'
import { XPBar } from './components/XPBar'
import { SpeechBubble } from './components/SpeechBubble'
import { FocusTimer } from './components/FocusTimer'
import { MoodCheckIn } from './components/MoodCheckIn'
import { SettingsPanel } from './components/SettingsPanel'
import { usePetStore } from './store/petStore'
import { generatePetDialogue } from './systems/anthropicClient'
import { getRecentMemories, saveMemory } from './systems/memorySystem'
import { useTimeSystem } from './hooks/useTimeSystem'

// Fallback dialogues per state when no API key is configured
const DEFAULT_DIALOGUES = {
  idle:  ['¡Hola! Me alegra verte. 🌟', '¿Cómo ha sido tu día?', '¡Siempre es un placer estar contigo!', 'Estoy aquí si necesitas compañía. 💛'],
  happy: ['¡Yay! ¡Eso me hace muy feliz! 💖', '¡Gracias por jugar conmigo!', '¡Eres increíble!', '¡Esto es lo mejor del día! ✨'],
  walk:  ['¡Estoy explorando mi pequeño mundo! 🐾', '¡Es un buen día para caminar!', '¡Mira qué lejos llegué! 🌿'],
  sleep: ['Zzzz... Un momento... 😴', '¡Estaba soñando contigo!', 'Necesito recargar energías...'],
  eat:   ['¡Mmm, qué rico! 🍽️', '¡La comida me da energía para jugar!', '¡Yum! ¡Delicioso!']
}

function getDefaultDialogue(state) {
  const options = DEFAULT_DIALOGUES[state] || DEFAULT_DIALOGUES.idle
  return options[Math.floor(Math.random() * options.length)]
}

export default function App() {
  const [bubbleText, setBubbleText]     = useState('')
  const [bubbleVisible, setBubbleVisible] = useState(false)
  const [showMoodCheck, setShowMoodCheck] = useState(false)

  const { phase } = useTimeSystem()
  const { petState, stage, mood, name, addXP, setPetState, setLastInteraction } = usePetStore()

  // Show mood check-in once per calendar day
  useEffect(() => {
    const lastCheckin = localStorage.getItem('pixie_last_checkin')
    const today = new Date().toDateString()
    if (lastCheckin !== today) {
      const timer = setTimeout(() => setShowMoodCheck(true), 1200)
      return () => clearTimeout(timer)
    }
  }, [])

  const showDialogue = useCallback((text) => {
    setBubbleText(text)
    setBubbleVisible(true)
  }, [])

  const hideDialogue = useCallback(() => {
    setBubbleVisible(false)
  }, [])

  // Called when user taps the pet
  const handlePetTap = useCallback(async () => {
    const now = Date.now()
    setPetState('happy')
    setLastInteraction(now)
    addXP(5)

    // Save interaction memory (non-blocking)
    saveMemory({
      text: 'El usuario interactuó con Pixie y la acarició',
      type: 'interaction',
      mood,
      tags: ['tap', 'interaction']
    }).catch(() => {})

    // Try Anthropic; fall back to default if unavailable
    try {
      const memories  = await getRecentMemories(7)
      const aiText    = await generatePetDialogue({
        petState,
        userMood: mood,
        memories: memories.slice(0, 5),
        petName: name,
        petStage: stage
      })
      showDialogue(aiText || getDefaultDialogue('happy'))
    } catch {
      showDialogue(getDefaultDialogue('happy'))
    }
  }, [petState, mood, name, stage, setPetState, setLastInteraction, addXP, showDialogue])

  // Called when focus timer completes a session
  const handleTimerComplete = useCallback(() => {
    showDialogue('¡Wow, completaste una sesión de enfoque! ¡Eres increíble! +50 XP ✨')
  }, [showDialogue])

  // Called after mood is selected in check-in modal
  const handleMoodSelect = useCallback((selectedMood) => {
    setShowMoodCheck(false)
    const greetings = {
      happy:    '¡Qué bien que estés feliz! Eso me alegra muchísimo. 💛',
      neutral:  'Entiendo, a veces los días son así. ¡Estoy aquí contigo! 🤍',
      sad:      'Oh... lo siento mucho. Te mando muchos abrazos virtuales. 💜',
      stressed: 'Respira hondo. Estoy aquí para acompañarte. Juntos es más fácil. 🌸'
    }
    const text = greetings[selectedMood] || '¡Gracias por contarme cómo te sientes!'
    setTimeout(() => showDialogue(text), 500)
  }, [showDialogue])

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh', overflow: 'hidden' }}>
      {/* Full-screen game canvas */}
      <GameCanvas onPetTap={handlePetTap} />

      {/* Top HUD: XP bar */}
      <XPBar phase={phase} />

      {/* Speech bubble centered above pet area */}
      <SpeechBubble
        text={bubbleText}
        visible={bubbleVisible}
        onClose={hideDialogue}
      />

      {/* Bottom: collapsible focus timer */}
      <FocusTimer onComplete={handleTimerComplete} />

      {/* Daily mood check-in modal */}
      <MoodCheckIn
        visible={showMoodCheck}
        onSelect={handleMoodSelect}
      />

      {/* Top-right: settings panel */}
      <SettingsPanel />
    </div>
  )
}
