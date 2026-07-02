// Phase 5 — LE pilier « identité incarnée » : une fonction PURE (et testée)
// qui mappe le vecteur de traits agrégé vers apparence + capacités.
// levity → wings/glide, sharp+weight → spikes/shell/mine, light → glow/aura,
// heat → dash/teinte chaude… (CLAUDE.md §4.5)

import type { TraitVector } from '../elements/traits'

export interface HeroTraits {
  aggregate: TraitVector
  applied: string[]
}

export interface HeroAppearance {
  tint: string
  scale: number
  glow: number
  appendages: Array<'wings' | 'spikes' | 'aura' | 'crown' | 'shell' | 'trail'>
}

export interface HeroAbilities {
  moveSpeed: number
  jump: number
  glide: number
  mine: number
  glow: number
  dash: number
}

// export function derive(traits: HeroTraits): { appearance: HeroAppearance; abilities: HeroAbilities }
