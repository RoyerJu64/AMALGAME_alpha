// Marcher sur le portail → île-biome suivante. Plus tard, les quêtes de
// l'île conditionneront l'activation du portail ; pour l'instant il est
// toujours actif (la boucle explore → portail → nouvelle île est le cœur).

import { getHero } from '../core/ecs'
import { useStore } from '../state/store'
import { getCurrentIsland } from '../world/island'

const TRIGGER_RADIUS_SQ = 0.55 ** 2
const TRIGGER_HEIGHT = 0.75

export function portalSystem(_dt: number): void {
  const island = getCurrentIsland()
  const hero = getHero()
  // Il faut être posé au niveau du portail (pas en dessous de la falaise).
  if (Math.abs(hero.position.y - island.portal.y) > TRIGGER_HEIGHT) return
  const dx = hero.position.x - island.portal.x
  const dz = hero.position.z - island.portal.z
  if (dx * dx + dz * dz < TRIGGER_RADIUS_SQ) {
    useStore.getState().nextBiome()
  }
}
