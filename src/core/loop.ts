// Enregistrement et ORDRE explicite des systèmes (CLAUDE.md §6).
// Appelé chaque frame depuis le rendu (GameLoop dans render/Scene.tsx).

import { movementSystem } from '../systems/movementSystem'
import { portalSystem } from '../systems/portalSystem'
import { spawnSystem } from '../systems/spawnSystem'
import { pickupSystem } from '../systems/pickupSystem'

export type System = (dt: number) => void

// Évite les téléportations après un onglet en arrière-plan.
const MAX_DT = 0.1

const systems: System[] = [
  movementSystem,
  portalSystem, // peut changer d'île →
  spawnSystem, // → repeuple si la clé d'île a changé
  pickupSystem,
  // Phase 5 : abilitySystem
]

export function runSystems(dt: number): void {
  const clamped = Math.min(dt, MAX_DT)
  for (const system of systems) system(clamped)
}
