// Ramassage : proximité héros/élément → inventaire + codex (Zustand).
// Les éléments ne bougent pas : ils vivent dans le store, pas dans l'ECS.

import { getHero } from '../core/ecs'
import { useStore } from '../state/store'

const PICKUP_RADIUS_SQ = 0.7 ** 2
const PICKUP_HEIGHT = 1.2

export function pickupSystem(_dt: number): void {
  const hero = getHero()
  const { islandElements, collectElement } = useStore.getState()
  for (const element of islandElements) {
    if (element.taken) continue
    if (Math.abs(hero.position.y - element.y) > PICKUP_HEIGHT) continue
    const dx = hero.position.x - element.x
    const dz = hero.position.z - element.z
    if (dx * dx + dz * dz < PICKUP_RADIUS_SQ) {
      collectElement(element.uid)
    }
  }
}
