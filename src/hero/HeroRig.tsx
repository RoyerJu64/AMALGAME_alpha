// Phase 0 : le héros est une simple boîte qui suit son entité ECS.
// Phase 5 : rig modulaire (corps/tête/membres) + appendices montés/retirés
// selon HeroAppearance (ailes, pointes, aura, couronne, coquille, traîne).

import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { getHero } from '../core/ecs'
import { initInput } from './controller'

export function HeroRig() {
  const group = useRef<Group>(null)

  useEffect(() => initInput(), [])

  useFrame(() => {
    const hero = getHero()
    group.current?.position.set(hero.position.x, hero.position.y, hero.position.z)
  })

  return (
    <group ref={group}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.8, 1, 0.8]} />
        {/* Accent chaud : contraste de valeur avec le sol (lisibilité, §1) */}
        <meshStandardMaterial color="#e0985a" roughness={1} />
      </mesh>
    </group>
  )
}
