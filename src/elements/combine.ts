// Phase 4 — LE cœur du jeu : moteur de combinaison émergent + curé.
// combine(a, b) : blend des TraitVector (clampé), union des tags,
// test des prédicats de découvertes → nom/visuel spéciaux ou résultat
// générique nommé par traits dominants. Fonction PURE et testée.

import type { TraitVector } from './traits'
import type { Visual } from './registry'

export interface CombinationResult {
  traits: TraitVector
  tags: string[]
  discoveryId?: string
  name: string
  visual: Visual
}

// export function combine(a: Combinable, b: Combinable): CombinationResult
