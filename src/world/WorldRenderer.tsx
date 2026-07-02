// Rendu de l'île-biome courante :
//  - tuiles = colonnes (du dessus au socle) dans UN InstancedMesh, teintées
//    par la palette + éclaircies avec l'altitude → terrasses lisibles ;
//  - portail (couleur accent, pulsation) sur la tuile la plus lointaine ;
//  - éléments ramassables : petits meshes low-poly qui flottent et tournent.

import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, MeshToonMaterial, Object3D } from 'three'
import type { Group, InstancedMesh, Mesh } from 'three'
import { createRng } from '../core/rng'
import { getElementDef } from '../elements/registry'
import { getGradientMap, getToonMaterial } from '../render/materials'
import { biomeAt } from './biomes'
import { getCurrentIsland, TILE_BASE_DEPTH } from './island'
import { useStore } from '../state/store'
import type { PlacedElement } from '../state/store'

const TILE_SIZE = 1

function PortalPad({ x, y, z, color }: { x: number; y: number; z: number; color: string }) {
  const mesh = useRef<Mesh>(null)
  // Matériau dédié (émissif animé) — pas le cache partagé.
  const material = useMemo(
    () =>
      new MeshToonMaterial({
        color: new Color(color),
        emissive: new Color(color),
        emissiveIntensity: 0.35,
        gradientMap: getGradientMap(),
      }),
    [color],
  )

  useEffect(() => () => material.dispose(), [material])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    material.emissiveIntensity = 0.35 + Math.sin(t * 3) * 0.2
    mesh.current?.scale.setScalar(1 + Math.sin(t * 3) * 0.05)
  })

  return (
    <mesh ref={mesh} position={[x, y + 0.12, z]} material={material} castShadow>
      <cylinderGeometry args={[0.45, 0.55, 0.24, 8]} />
    </mesh>
  )
}

function elementGeometry(shape: string) {
  switch (shape) {
    case 'shard':
      return <octahedronGeometry args={[0.24, 0]} />
    case 'orb':
      return <icosahedronGeometry args={[0.2, 0]} />
    case 'feather':
      return <boxGeometry args={[0.42, 0.09, 0.2]} />
    case 'bloom':
      return <dodecahedronGeometry args={[0.22, 0]} />
    default:
      return <boxGeometry args={[0.32, 0.32, 0.32]} />
  }
}

function ElementMesh({ placed, phase }: { placed: PlacedElement; phase: number }) {
  const def = getElementDef(placed.defId)
  return (
    <mesh
      position={[placed.x, placed.y + 0.55, placed.z]}
      rotation={[0, 0, def.visual.shape === 'feather' ? 0.55 : 0]}
      userData={{ baseY: placed.y + 0.55, phase }}
      material={getToonMaterial(def.visual.color, def.visual.emissive)}
      castShadow
    >
      {elementGeometry(def.visual.shape)}
    </mesh>
  )
}

/** Flottement/rotation impératifs sur les enfants — pas de re-render React. */
function ElementsRenderer() {
  const elements = useStore((s) => s.islandElements)
  const group = useRef<Group>(null)

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const g = group.current
    if (!g) return
    for (const child of g.children) {
      const { baseY, phase } = child.userData as { baseY: number; phase: number }
      child.rotation.y = t * 1.2 + phase
      child.position.y = baseY + Math.sin(t * 2.2 + phase) * 0.07
    }
  })

  return (
    <group ref={group}>
      {elements
        .filter((e) => !e.taken)
        .map((e, i) => (
          <ElementMesh key={e.uid} placed={e} phase={i * 1.7} />
        ))}
    </group>
  )
}

export function WorldRenderer() {
  const mesh = useRef<InstancedMesh>(null)
  // Abonnements : re-rendu quand la seed ou le biome change.
  useStore((s) => s.seed)
  const biomeIndex = useStore((s) => s.biomeIndex)

  const island = getCurrentIsland()
  const palette = biomeAt(biomeIndex).palette
  // Matériau blanc : la couleur vient des instances (instanceColor).
  const material = useMemo(() => getToonMaterial('#ffffff'), [])

  useLayoutEffect(() => {
    const instanced = mesh.current
    if (!instanced) return

    const rng = createRng(`${island.key}:tiles`)
    const dummy = new Object3D()
    const color = new Color()
    const base = new Color(palette.ground)

    island.tiles.forEach((tile, i) => {
      // Colonne : du dessus de tuile (tile.y) jusque sous le niveau 0,
      // pour des parois de falaise pleines (pas de vide entre terrasses).
      const depth = tile.y + TILE_BASE_DEPTH
      dummy.position.set(tile.x, tile.y - depth / 2, tile.z)
      dummy.scale.set(TILE_SIZE, depth, TILE_SIZE)
      dummy.updateMatrix()
      instanced.setMatrixAt(i, dummy.matrix)

      // Damier discret + jitter seedé + éclaircissement à l'altitude.
      const checker = (tile.x + tile.z) % 2 === 0 ? -0.015 : 0.015
      color.copy(base)
      color.offsetHSL(
        (rng() - 0.5) * 0.012,
        0,
        checker + (rng() - 0.5) * 0.03 + tile.y * 0.045,
      )
      instanced.setColorAt(i, color)
    })

    instanced.instanceMatrix.needsUpdate = true
    if (instanced.instanceColor) instanced.instanceColor.needsUpdate = true
  }, [island, palette.ground])

  return (
    <>
      {/* key : remonte le mesh quand l'île change (le count varie) */}
      <instancedMesh
        key={island.key}
        ref={mesh}
        args={[undefined, undefined, island.tiles.length]}
        material={material}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <PortalPad
        x={island.portal.x}
        y={island.portal.y}
        z={island.portal.z}
        color={palette.accent}
      />
      <ElementsRenderer />
    </>
  )
}
