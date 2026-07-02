// Monde ECS Miniplex + types de composants.
// Les systèmes (src/systems/*) itèrent sur les queries exportées ici.

import { World } from 'miniplex'
import type { With } from 'miniplex'

export interface Vec3 {
  x: number
  y: number
  z: number
}

export type Entity = {
  position: Vec3
  velocity?: Vec3
  hero?: true
  // Phase 3+ : element?: { id: string }, pickup?: true, …
}

export const world = new World<Entity>()

export const heroQuery = world.with('hero', 'position', 'velocity')

export type HeroEntity = With<Entity, 'hero' | 'position' | 'velocity'>

let heroEntity: HeroEntity | null = null

/** Le héros est un singleton, créé paresseusement (idempotent sous HMR/StrictMode). */
export function getHero(): HeroEntity {
  if (!heroEntity) {
    heroEntity = world.add({
      hero: true,
      position: { x: 0, y: 0, z: 0 },
      velocity: { x: 0, y: 0, z: 0 },
    }) as HeroEntity
  }
  return heroEntity
}
