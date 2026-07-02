// État UI / meta (Zustand) — HORS du hot-path 3D (CLAUDE.md §2).
// Les systèmes y accèdent via useStore.getState() (pas de hook par frame).

import { create } from 'zustand'
import { DEFAULT_SEED } from '../core/rng'

/** Un élément posé sur l'île courante (position figée, ramassable). */
export interface PlacedElement {
  uid: string
  defId: string
  x: number
  y: number
  z: number
  taken: boolean
}

interface AmalgameState {
  seed: string
  setSeed: (seed: string) => void
  // Index de l'île-biome courante ; incrémenté en franchissant le portail.
  biomeIndex: number
  nextBiome: () => void
  // Éléments posés sur l'île courante (remplacés à chaque nouvelle île).
  islandElements: PlacedElement[]
  setIslandElements: (elements: PlacedElement[]) => void
  collectElement: (uid: string) => void
  // Inventaire persistant (id élément → quantité) + codex des ids rencontrés.
  inventory: Record<string, number>
  codexElements: string[]
  // Taille des blocs de pixels du PixelPass ; <= 1 = désactivé.
  // HD par défaut (décision DA du 2026-07-02), le curseur reste dispo.
  pixelGranularity: number
  setPixelGranularity: (granularity: number) => void
}

export const useStore = create<AmalgameState>()((set) => ({
  seed: DEFAULT_SEED,
  setSeed: (seed) => set({ seed }),
  biomeIndex: 0,
  nextBiome: () => set((s) => ({ biomeIndex: s.biomeIndex + 1 })),
  islandElements: [],
  setIslandElements: (islandElements) => set({ islandElements }),
  collectElement: (uid) =>
    set((s) => {
      const element = s.islandElements.find((e) => e.uid === uid)
      if (!element || element.taken) return {}
      return {
        islandElements: s.islandElements.map((e) =>
          e.uid === uid ? { ...e, taken: true } : e,
        ),
        inventory: {
          ...s.inventory,
          [element.defId]: (s.inventory[element.defId] ?? 0) + 1,
        },
        codexElements: s.codexElements.includes(element.defId)
          ? s.codexElements
          : [...s.codexElements, element.defId],
      }
    }),
  inventory: {},
  codexElements: [],
  pixelGranularity: 1,
  setPixelGranularity: (pixelGranularity) => set({ pixelGranularity }),
}))
