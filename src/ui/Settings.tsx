// Réglages exposés (outil de création, CLAUDE.md §6). Phase 1 : granularité
// de la pixelisation. À venir : FOV, vitesse…

import { useState } from 'react'
import { useStore } from '../state/store'

export function Settings() {
  const [open, setOpen] = useState(false)
  const granularity = useStore((s) => s.pixelGranularity)
  const setPixelGranularity = useStore((s) => s.setPixelGranularity)

  return (
    <div className="settings">
      <button
        type="button"
        className="settings-toggle"
        aria-label="Réglages"
        onClick={() => setOpen((o) => !o)}
      >
        ⚙
      </button>
      {open && (
        <div className="settings-panel">
          <label>
            <span>
              Pixels — {granularity <= 1 ? 'HD (off)' : `×${granularity}`}
            </span>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={granularity}
              onChange={(e) => setPixelGranularity(Number(e.target.value))}
            />
            <span className="settings-hint">HD ← → rétro</span>
          </label>
        </div>
      )}
    </div>
  )
}
