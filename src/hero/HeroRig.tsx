// Rig modulaire low-poly : quelques boîtes biseautées (jambes, corps, tête)
// + repères de face (yeux). Le rig pivote en douceur vers la direction de
// déplacement. Phase 5 : appendices montés/retirés selon HeroAppearance.

import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import type { Group } from 'three'
import { getHero } from '../core/ecs'
import { dampAngle } from '../core/math'
import { getToonMaterial } from '../render/materials'
import { initInput } from './controller'

const TURN_SPEED = 10
// En dessous de cette vitesse on garde le cap (évite les pivots parasites).
const FACE_MIN_SPEED = 0.4
// Bevel discret (CLAUDE.md §1), lisible malgré la pixelisation.
const BEVEL = 0.04

export function HeroRig() {
  const group = useRef<Group>(null)
  const yaw = useRef(0)

  const materials = useMemo(
    () => ({
      legs: getToonMaterial('#8a5a33'),
      body: getToonMaterial('#e0985a'),
      head: getToonMaterial('#f4e6d0'),
      eyes: getToonMaterial('#2b2420'),
    }),
    [],
  )

  useEffect(() => initInput(), [])

  useFrame((_, dt) => {
    const hero = getHero()
    const rig = group.current
    if (!rig) return

    rig.position.set(hero.position.x, hero.position.y, hero.position.z)

    const speed = Math.hypot(hero.velocity.x, hero.velocity.z)
    if (speed > FACE_MIN_SPEED) {
      const targetYaw = Math.atan2(hero.velocity.x, hero.velocity.z)
      yaw.current = dampAngle(yaw.current, targetYaw, TURN_SPEED, dt)
    }
    rig.rotation.y = yaw.current
  })

  // La face du héros est du côté +Z (yeux) ; yaw = atan2(vx, vz) l'y aligne.
  return (
    <group ref={group}>
      <RoundedBox
        args={[0.22, 0.3, 0.22]}
        radius={BEVEL}
        smoothness={2}
        position={[-0.18, 0.15, 0]}
        material={materials.legs}
        castShadow
      />
      <RoundedBox
        args={[0.22, 0.3, 0.22]}
        radius={BEVEL}
        smoothness={2}
        position={[0.18, 0.15, 0]}
        material={materials.legs}
        castShadow
      />
      <RoundedBox
        args={[0.7, 0.45, 0.5]}
        radius={BEVEL}
        smoothness={2}
        position={[0, 0.53, 0]}
        material={materials.body}
        castShadow
      />
      <RoundedBox
        args={[0.55, 0.45, 0.55]}
        radius={BEVEL}
        smoothness={2}
        position={[0, 0.98, 0]}
        material={materials.head}
        castShadow
      />
      <mesh position={[-0.13, 1.02, 0.29]} material={materials.eyes}>
        <boxGeometry args={[0.09, 0.12, 0.05]} />
      </mesh>
      <mesh position={[0.13, 1.02, 0.29]} material={materials.eyes}>
        <boxGeometry args={[0.09, 0.12, 0.05]} />
      </mesh>
    </group>
  )
}
