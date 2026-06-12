import React, { useEffect, useRef } from 'react'

export function SpeechBubble({ text, visible, onClose }) {
  const timerRef = useRef(null)

  useEffect(() => {
    if (visible && text) {
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => {
        if (onClose) onClose()
      }, 6000)
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [visible, text, onClose])

  return (
    <div
      className={`speech-bubble${!visible ? ' hidden' : ''}`}
      style={{
        left: '50%',
        transform: 'translateX(-50%)',
        top: '16%',
        pointerEvents: visible ? 'auto' : 'none',
        cursor: visible ? 'pointer' : 'default'
      }}
      onClick={visible ? onClose : undefined}
    >
      {text || ''}
    </div>
  )
}
