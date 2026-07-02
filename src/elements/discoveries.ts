// Phase 4 — combinaisons nommées : des prédicats sur (traits, tags).
// Ex. traits.heat > 0.6 && tags.includes('ethereal') → « Braise Astrale ».
// Récompense de curiosité, entrée codex — aucune recette obligatoire.

import type { TraitVector } from './traits'
import type { Visual } from './registry'

export interface DiscoveryDef {
  id: string
  name: string
  matches: (traits: TraitVector, tags: string[]) => boolean
  visual: Visual
}

export const DISCOVERIES: DiscoveryDef[] = []
