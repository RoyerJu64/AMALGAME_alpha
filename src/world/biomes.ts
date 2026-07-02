// Phase 2 — registre des biomes, data-driven (CLAUDE.md §4.3).

// Deviendra une union littérale ('plaines' | 'cristallin' | …) en Phase 2.
export type BiomeId = string

export interface BiomeDef {
  id: BiomeId
  name: string
  palette: { ground: string; prop: string; accent: string; sky: string }
  noise: { biomeScale: number; reliefScale: number }
  elementTable: Array<{ elementId: string; weight: number }>
  propDensity: number
}

export const BIOMES: BiomeDef[] = []
