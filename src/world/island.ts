// Île-biome finie : masque procédural (falloff radial + bruit simplex),
// entourée de vide, avec RELIEF en terrasses cohérentes :
//  - bruit basse fréquence (2-3 grandes collines par île, pas du bruit tuile
//    par tuile) passé par une courbe de puissance → plaines larges, flancs
//    francs, sommets marqués ;
//  - quantifié en niveaux entiers (0..MAX_LEVEL × LEVEL_HEIGHT) → terrasses ;
//  - aplati près des côtes (falloff) et autour du spawn.
// La BFS d'accessibilité applique la règle de jeu (marche = +1 niveau,
// saut = +2) : le portail est posé sur la tuile ATTEIGNABLE la plus
// éloignée du spawn — chemin garanti, saut compris.

import { getHero } from '../core/ecs'
import { useStore } from '../state/store'
import { makeNoise2D } from './noise'

export const ISLAND_SIZE = 48
export const LEVEL_HEIGHT = 0.5
// Épaisseur de socle sous le niveau 0 (les colonnes descendent jusque-là).
export const TILE_BASE_DEPTH = 0.4
const MAX_LEVEL = 4

const MASK_SCALE = 0.12
const MASK_WEIGHT = 0.25
const SOLID_THRESHOLD = 0.42
// Petit disque toujours solide (et aplati) au centre : spawn garanti.
const SPAWN_DISK_RADIUS = 2

const RELIEF_SCALE = 0.045 // basse fréquence : 2-3 grandes collines par île
const RELIEF_SHARPNESS = 1.7 // pow → écrase les plaines, dresse les collines
const RELIEF_RELAX_PASSES = 2 // lissage : comble les creux/rabote les pics isolés
// Montée max franchissable (en niveaux) : 1 en marchant, 2 en sautant.
const MAX_CLIMB = 2

export interface IslandTile {
  // Coordonnées MONDE du centre de la tuile ; y = altitude du dessus.
  x: number
  y: number
  z: number
  reachable: boolean
}

export interface Island {
  key: string
  size: number
  solid: Uint8Array // masque size×size, index = ix + iz * size
  levels: Uint8Array // niveau de relief par tuile (0..MAX_LEVEL)
  tiles: IslandTile[]
  spawn: IslandTile
  portal: IslandTile
}

export function generateIsland(key: string, size = ISLAND_SIZE): Island {
  const maskNoise = makeNoise2D(`${key}:mask`)
  const reliefNoise = makeNoise2D(`${key}:relief`)
  const center = (size - 1) / 2
  const raw = new Uint8Array(size * size)
  const maskValues = new Float32Array(size * size)

  for (let iz = 0; iz < size; iz++) {
    for (let ix = 0; ix < size; ix++) {
      // Falloff quadratique depuis le centre + bruit → côte organique.
      const dx = (ix - center) / (size / 2)
      const dz = (iz - center) / (size / 2)
      const falloff = 1 - (dx * dx + dz * dz)
      const value = falloff + maskNoise(ix * MASK_SCALE, iz * MASK_SCALE) * MASK_WEIGHT
      const inSpawnDisk = Math.hypot(ix - center, iz - center) <= SPAWN_DISK_RADIUS
      maskValues[ix + iz * size] = value
      if (value > SOLID_THRESHOLD || inSpawnDisk) raw[ix + iz * size] = 1
    }
  }

  // Flood fill de forme (sans relief) : élimine les îlots déconnectés.
  const start = Math.round(center) + Math.round(center) * size
  const solid = floodFill(raw, size, start, () => true).visited

  // Relief : collines quantifiées, plus hautes vers l'intérieur des terres.
  const levels = new Uint8Array(size * size)
  for (let iz = 0; iz < size; iz++) {
    for (let ix = 0; ix < size; ix++) {
      const i = ix + iz * size
      if (!solid[i]) continue
      // 0 sur la côte → 1 à l'intérieur : les bords restent des plages plates.
      const interior = Math.min(
        1,
        Math.max(0, (maskValues[i] - SOLID_THRESHOLD) / 0.45) * 1.5,
      )
      const n = reliefNoise(ix * RELIEF_SCALE, iz * RELIEF_SCALE) * 0.5 + 0.5
      const hills = Math.pow(n, RELIEF_SHARPNESS)
      levels[i] = Math.min(MAX_LEVEL, Math.round(hills * interior * MAX_LEVEL))
    }
  }

  // Relaxation : une tuile entourée (3+/4 voisins) de plus haut monte,
  // entourée de plus bas descend → terrasses larges et cohérentes au lieu
  // de bandes d'une tuile déchiquetées.
  for (let pass = 0; pass < RELIEF_RELAX_PASSES; pass++) {
    const next = levels.slice()
    for (let i = 0; i < levels.length; i++) {
      if (!solid[i]) continue
      const ix = i % size
      const iz = Math.floor(i / size)
      let higher = 0
      let lower = 0
      const neighbors = [
        [ix - 1, iz],
        [ix + 1, iz],
        [ix, iz - 1],
        [ix, iz + 1],
      ] as const
      for (const [nx, nz] of neighbors) {
        if (nx < 0 || nz < 0 || nx >= size || nz >= size) continue
        const ni = nx + nz * size
        if (!solid[ni]) continue
        if (levels[ni] > levels[i]) higher++
        else if (levels[ni] < levels[i]) lower++
      }
      if (higher >= 3) next[i] = levels[i] + 1
      else if (lower >= 3 && levels[i] > 0) next[i] = levels[i] - 1
    }
    levels.set(next)
  }

  // Zone de spawn aplatie au niveau de la tuile centrale.
  const spawnLevel = levels[start]
  for (let iz = 0; iz < size; iz++) {
    for (let ix = 0; ix < size; ix++) {
      if (Math.hypot(ix - center, iz - center) <= SPAWN_DISK_RADIUS + 1) {
        const i = ix + iz * size
        if (solid[i]) levels[i] = spawnLevel
      }
    }
  }

  // BFS jouable : montée ≤ MAX_CLIMB niveaux (descente libre).
  // La dernière tuile visitée est la plus éloignée à pied → portail.
  const play = floodFill(
    solid,
    size,
    start,
    (from, to) => levels[to] - levels[from] <= MAX_CLIMB,
  )

  const tiles: IslandTile[] = []
  for (let i = 0; i < solid.length; i++) {
    if (solid[i]) {
      tiles.push({
        x: (i % size) - center,
        y: levels[i] * LEVEL_HEIGHT,
        z: Math.floor(i / size) - center,
        reachable: play.visited[i] === 1,
      })
    }
  }

  const tileAt = (index: number): IslandTile => ({
    x: (index % size) - center,
    y: levels[index] * LEVEL_HEIGHT,
    z: Math.floor(index / size) - center,
    reachable: true,
  })

  return {
    key,
    size,
    solid,
    levels,
    tiles,
    spawn: tileAt(start),
    portal: tileAt(play.farthest),
  }
}

/** BFS 4-voisins sur le masque ; `canPass(from, to)` filtre les arêtes. */
function floodFill(
  mask: Uint8Array,
  size: number,
  start: number,
  canPass: (from: number, to: number) => boolean,
): { visited: Uint8Array; farthest: number } {
  const visited = new Uint8Array(size * size)
  const queue: number[] = [start]
  visited[start] = 1
  let farthest = start
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head]
    farthest = index
    const ix = index % size
    const iz = Math.floor(index / size)
    const neighbors = [
      [ix - 1, iz],
      [ix + 1, iz],
      [ix, iz - 1],
      [ix, iz + 1],
    ] as const
    for (const [nx, nz] of neighbors) {
      if (nx < 0 || nz < 0 || nx >= size || nz >= size) continue
      const ni = nx + nz * size
      if (mask[ni] && !visited[ni] && canPass(index, ni)) {
        visited[ni] = 1
        queue.push(ni)
      }
    }
  }
  return { visited, farthest }
}

/** Altitude du sol (dessus de tuile) sous ce point monde ; -Infinity = vide. */
export function groundHeightAt(island: Island, x: number, z: number): number {
  const center = (island.size - 1) / 2
  const ix = Math.round(x + center)
  const iz = Math.round(z + center)
  if (ix < 0 || iz < 0 || ix >= island.size || iz >= island.size) return -Infinity
  const i = ix + iz * island.size
  if (island.solid[i] !== 1) return -Infinity
  return island.levels[i] * LEVEL_HEIGHT
}

export function respawnHero(island: Island): void {
  const hero = getHero()
  hero.position.x = island.spawn.x
  hero.position.y = island.spawn.y
  hero.position.z = island.spawn.z
  hero.velocity.x = 0
  hero.velocity.y = 0
  hero.velocity.z = 0
}

let current: Island | null = null

/**
 * Île du biome courant (seed + biomeIndex lus dans le store).
 * Régénère quand le biome change et replace alors le héros au spawn.
 * Appelée aussi bien par les systèmes (par frame) que par le rendu.
 */
export function getCurrentIsland(): Island {
  const { seed, biomeIndex } = useStore.getState()
  const key = `${seed}:biome:${biomeIndex}`
  if (!current || current.key !== key) {
    current = generateIsland(key)
    respawnHero(current)
  }
  return current
}
