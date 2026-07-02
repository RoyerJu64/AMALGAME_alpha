import { useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { runSystems } from '../core/loop'
import { getHero } from '../core/ecs'
import { damp } from '../core/math'
import { WorldRenderer } from '../world/WorldRenderer'
import { HeroRig } from '../hero/HeroRig'

// Offset caméra fixe : pitch ≈ −30° (atan(11/19)), yaw nul. Ne tourne JAMAIS.
const CAM_OFFSET = { x: 0, y: 11, z: 19 }
// Raideur du suivi : bas = traîne doucement derrière le héros.
const CAM_FOLLOW = 4

/** Fait tourner les systèmes ECS une fois par frame, avant le rendu. */
function GameLoop() {
  useFrame((_, dt) => {
    runSystems(dt)
  })
  return null
}

/**
 * La caméra suit la POSITION du héros par lissage exponentiel.
 * L'orientation est fixée une seule fois au montage — seul le
 * translate bouge, jamais la rotation (CLAUDE.md §1).
 */
function FollowCamera() {
  const camera = useThree((s) => s.camera)

  useEffect(() => {
    const hero = getHero()
    camera.position.set(
      hero.position.x + CAM_OFFSET.x,
      hero.position.y + CAM_OFFSET.y,
      hero.position.z + CAM_OFFSET.z,
    )
    camera.lookAt(hero.position.x, hero.position.y + 0.5, hero.position.z)
  }, [camera])

  useFrame((_, dt) => {
    const hero = getHero()
    camera.position.x = damp(camera.position.x, hero.position.x + CAM_OFFSET.x, CAM_FOLLOW, dt)
    camera.position.y = damp(camera.position.y, hero.position.y + CAM_OFFSET.y, CAM_FOLLOW, dt)
    camera.position.z = damp(camera.position.z, hero.position.z + CAM_OFFSET.z, CAM_FOLLOW, dt)
  })

  return null
}

export function Scene() {
  return (
    <>
      {/* Fond/fog neutres assortis — palettes par biome en Phase 2 */}
      <color attach="background" args={['#a9aeb6']} />
      <fog attach="fog" args={['#a9aeb6', 30, 90]} />

      <ambientLight intensity={0.6} />
      <directionalLight position={[8, 14, 6]} intensity={1.1} />

      <GameLoop />
      <FollowCamera />
      <WorldRenderer />
      <HeroRig />
    </>
  )
}
