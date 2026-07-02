// Phase 3 — registre data-driven des éléments (CLAUDE.md §4.2).
// Les éléments sont de la DONNÉE typée, jamais du code dans les systèmes.

import type { BiomeId } from '../world/biomes'
import type { TraitVector } from './traits'

export interface Visual {
  color: string // teinte de base (hex)
  emissive?: string
  shape: 'shard' | 'orb' | 'feather' | 'block' | 'bloom'
  particle?: 'sparkle' | 'ember' | 'drift'
}

export interface ElementDef {
  id: string
  name: string
  biomeOrigin: BiomeId
  rarity: number // poids de spawn (plus haut = plus rare)
  traits: TraitVector
  tags: string[] // 'mineral' | 'organic' | 'ethereal' | …
  visual: Visual
}

// Ex. Phase 3 : pierre { weight:+0.8, sharp:+0.3 }, plume { levity:+0.9 },
// cristal { arcane:+0.8, light:+0.7 }…
export const ELEMENTS: ElementDef[] = []
