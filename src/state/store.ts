// État UI / meta (Zustand) — HORS du hot-path 3D (CLAUDE.md §2).
// Phase 3+ : inventaire, codex ; Phase 1 : réglages (granularity, FOV…).

import { create } from 'zustand'
import { DEFAULT_SEED } from '../core/rng'

interface AmalgameState {
  seed: string
  setSeed: (seed: string) => void
}

export const useStore = create<AmalgameState>()((set) => ({
  seed: DEFAULT_SEED,
  setSeed: (seed) => set({ seed }),
}))
