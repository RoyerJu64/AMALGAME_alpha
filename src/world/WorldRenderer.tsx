// Phase 0 : sol plat = une seule grille de tuiles en InstancedMesh.
// Phase 2 : sera remplacé par un rendu par chunk streamé (chunks.ts),
// avec relief et palette par biome — même technique InstancedMesh.

import { useLayoutEffect, useRef } from 'react'
import { Color, Object3D } from 'three'
import type { InstancedMesh } from 'three'
import { createRng } from '../core/rng'
import { useStore } from '../state/store'

const GRID_SIZE = 48
const TILE_COUNT = GRID_SIZE * GRID_SIZE
const TILE_HEIGHT = 0.4
// Tuiles de 0.96 : le petit interstice fait lire la grille en gray-box.
const TILE_SIZE = 0.96

export function WorldRenderer() {
  const mesh = useRef<InstancedMesh>(null)
  const seed = useStore((s) => s.seed)

  useLayoutEffect(() => {
    const instanced = mesh.current
    if (!instanced) return

    const rng = createRng(`${seed}:ground`)
    const dummy = new Object3D()
    const color = new Color()
    const half = (GRID_SIZE - 1) / 2

    for (let i = 0; i < TILE_COUNT; i++) {
      const x = i % GRID_SIZE
      const z = Math.floor(i / GRID_SIZE)
      // Dessus des tuiles à y = 0 : le héros marche sur le plan y = 0.
      dummy.position.set(x - half, -TILE_HEIGHT / 2, z - half)
      dummy.updateMatrix()
      instanced.setMatrixAt(i, dummy.matrix)

      // Damier discret + jitter seedé : lisibilité du déplacement en gray-box.
      const base = (x + z) % 2 === 0 ? 0.6 : 0.65
      const l = base + (rng() - 0.5) * 0.05
      color.setRGB(l * 0.97, l, l * 1.03)
      instanced.setColorAt(i, color)
    }

    instanced.instanceMatrix.needsUpdate = true
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
  }, [seed])

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, TILE_COUNT]}>
      <boxGeometry args={[TILE_SIZE, TILE_HEIGHT, TILE_SIZE]} />
      <meshStandardMaterial roughness={1} />
    </instancedMesh>
  )
}
