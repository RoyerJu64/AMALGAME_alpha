// Déplacement libre lissé + relief :
//  - marche : franchit ±1 niveau (marches), collé au sol en montée/descente ;
//  - falaise de ≥ 2 niveaux : bloque (mur) → il faut SAUTER par-dessus ;
//  - saut (espace) : v = 9.2 → apogée ~1.4, franchit 2 niveaux, pas 3 ;
//  - hors des tuiles : gravité, chute dans le vide, respawn (aucun échec) ;
//  - R : respawn volontaire (anti-coincement, debug).

import { heroQuery } from '../core/ecs'
import { damp } from '../core/math'
import {
  HERO_ACCEL,
  HERO_MOVE_SPEED,
  consumeJump,
  consumeRespawn,
  readMoveInput,
} from '../hero/controller'
import { LEVEL_HEIGHT, getCurrentIsland, groundHeightAt, respawnHero } from '../world/island'

const GRAVITY = 30
const JUMP_VELOCITY = 9.2
// Marche d'un niveau franchissable en marchant (+ petite tolérance).
const MAX_STEP_UP = LEVEL_HEIGHT + 0.05
// En l'air, on ne « monte » pas les marches : il faut être au-dessus du bord.
const AIR_CLEARANCE = 0.05
const GROUND_EPS = 0.02
// Sous cette altitude, la chute est actée → respawn.
const KILL_Y = -14

export function movementSystem(dt: number): void {
  const input = readMoveInput()
  const island = getCurrentIsland()
  const jump = consumeJump()
  const respawn = consumeRespawn()

  for (const hero of heroQuery) {
    if (respawn) {
      respawnHero(island)
      continue
    }

    const groundBefore = groundHeightAt(island, hero.position.x, hero.position.z)
    const grounded =
      hero.velocity.y <= 0 &&
      groundBefore !== -Infinity &&
      Math.abs(hero.position.y - groundBefore) <= GROUND_EPS

    if (jump && grounded) hero.velocity.y = JUMP_VELOCITY

    hero.velocity.x = damp(hero.velocity.x, input.x * HERO_MOVE_SPEED, HERO_ACCEL, dt)
    hero.velocity.z = damp(hero.velocity.z, input.z * HERO_MOVE_SPEED, HERO_ACCEL, dt)

    // Déplacement axe par axe : un mur trop haut bloque l'axe, on glisse
    // le long (et en l'air, on passe si on est au-dessus du bord).
    const stepAllowance = grounded ? MAX_STEP_UP : AIR_CLEARANCE
    const nextX = hero.position.x + hero.velocity.x * dt
    if (groundHeightAt(island, nextX, hero.position.z) > hero.position.y + stepAllowance) {
      hero.velocity.x = 0
    } else {
      hero.position.x = nextX
    }
    const nextZ = hero.position.z + hero.velocity.z * dt
    if (groundHeightAt(island, hero.position.x, nextZ) > hero.position.y + stepAllowance) {
      hero.velocity.z = 0
    } else {
      hero.position.z = nextZ
    }

    // Résolution verticale.
    const ground = groundHeightAt(island, hero.position.x, hero.position.z)
    const heightAboveGround = hero.position.y - ground
    const snapToGround =
      ground !== -Infinity &&
      hero.velocity.y <= 0 &&
      // au sol / montée d'une marche (y sous le sol) / descente d'une marche
      (heightAboveGround <= GROUND_EPS || (grounded && heightAboveGround <= MAX_STEP_UP))

    if (snapToGround) {
      hero.position.y = ground
      hero.velocity.y = 0
    } else {
      hero.velocity.y -= GRAVITY * dt
      hero.position.y += hero.velocity.y * dt
      // Atterrissage : on ne traverse pas le sol.
      if (ground !== -Infinity && hero.velocity.y < 0 && hero.position.y < ground) {
        hero.position.y = ground
        hero.velocity.y = 0
      }
      if (hero.position.y < KILL_Y) respawnHero(island)
    }
  }
}
