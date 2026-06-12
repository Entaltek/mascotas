import React, { useState, useEffect } from 'react'
import { usePetStore } from '../store/petStore'

export function SettingsPanel() {
  const [open, setOpen] = useState(false)
  const [keyInput, setKeyInput] = useState('')
  const [saved, setSaved] = useState(false)
  const setApiKey = usePetStore((s) => s.setApiKey)

  // Pre-fill with existing stored key (masked)
  useEffect(() => {
    const existing = localStorage.getItem('pixie_anthropic_key')
    if (existing) {
      setKeyInput(existing)
    }
  }, [open])

  const handleSave = () => {
    const trimmed = keyInput.trim()
    if (trimmed) {
      setApiKey(trimmed)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSave()
    if (e.key === 'Escape') setOpen(false)
  }

  return (
    <>
      <button
        className="settings-btn"
        onClick={() => setOpen((o) => !o)}
        title="Configuración"
      >
        ⚙️
      </button>

      {open && (
        <div className="settings-panel-popup glass-panel">
          <div className="settings-label">Clave API de Anthropic</div>
          <input
            className="settings-input"
            type="password"
            placeholder="sk-ant-..."
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
          />
          <div style={{ fontSize: '6px', color: 'rgba(255,255,255,0.5)', marginTop: 6, lineHeight: 1.8 }}>
            Permite que Pixie te hable con IA.<br />
            Tu clave se guarda solo en este dispositivo.
          </div>
          <button className="settings-save-btn" onClick={handleSave}>
            {saved ? '✓ Guardado' : 'Guardar'}
          </button>
          <button
            className="settings-save-btn"
            style={{ marginTop: 6, background: 'rgba(100,100,100,0.3)', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setOpen(false)}
          >
            Cerrar
          </button>
        </div>
      )}
    </>
  )
}
