// Peuple l'île courante en éléments, une fois par île (détection par clé) :
// tuiles ATTEIGNABLES uniquement (BFS jouable), loin du spawn et du portail,
// espacées entre elles ; types tirés au poids dans la table du biome.
// 100 % déterministe : rng dérivé de la clé de l'île.

import { createRng, pickWeighted, shuffleInPlace } from '../core/rng'
import { biomeAt } from '../world/biomes'
import { getCurrentIsland } from '../world/island'
import { useStore } from '../state/store'
import type { PlacedElement } from '../state/store'

const ELEMENTS_PER_ISLAND = 16
const MIN_SPACING = 2.4
const MIN_FROM_SPAWN = 5

let spawnedForKey: string | null = null

export function spawnSystem(_dt: number): void {
  const island = getCurrentIsland()
  if (spawnedForKey === island.key) return
  spawnedForKey = island.key

  const { biomeIndex, setIslandElements } = useStore.getState()
  const biome = biomeAt(biomeIndex)
  if (biome.elementTable.length === 0) {
    setIslandElements([])
    return
  }

  const rng = createRng(`${island.key}:elements`)
  const candidates = island.tiles.filter((tile) => {
    if (!tile.reachable) return false
    if (tile.x === island.portal.x && tile.z === island.portal.z) return false
    return Math.hypot(tile.x - island.spawn.x, tile.z - island.spawn.z) > MIN_FROM_SPAWN
  })
  shuffleInPlace(rng, candidates)

  const placed: PlacedElement[] = []
  for (const tile of candidates) {
    if (placed.length >= ELEMENTS_PER_ISLAND) break
    const tooClose = placed.some(
      (p) => Math.hypot(p.x - tile.x, p.z - tile.z) < MIN_SPACING,
    )
    if (tooClose) continue
    const entry = pickWeighted(rng, biome.elementTable, (e) => e.weight)
    placed.push({
      uid: `${island.key}:${placed.length}`,
      defId: entry.elementId,
      x: tile.x,
      y: tile.y,
      z: tile.z,
      taken: false,
    })
  }

  setIslandElements(placed)
}
