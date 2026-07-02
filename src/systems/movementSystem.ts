// Déplacement libre lissé : la vélocité est amortie vers la vélocité cible
// (input × vitesse), puis intégrée. Donne l'accélération/décélération douce.

import { heroQuery } from '../core/ecs'
import { damp } from '../core/math'
import { HERO_ACCEL, HERO_MOVE_SPEED, readMoveInput } from '../hero/controller'

export function movementSystem(dt: number): void {
  const input = readMoveInput()
  for (const hero of heroQuery) {
    hero.velocity.x = damp(hero.velocity.x, input.x * HERO_MOVE_SPEED, HERO_ACCEL, dt)
    hero.velocity.z = damp(hero.velocity.z, input.z * HERO_MOVE_SPEED, HERO_ACCEL, dt)
    hero.position.x += hero.velocity.x * dt
    hero.position.z += hero.velocity.z * dt
  }
}
