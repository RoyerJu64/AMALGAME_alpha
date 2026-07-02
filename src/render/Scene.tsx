import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Object3D } from 'three'
import type { DirectionalLight } from 'three'
import { runSystems } from '../core/loop'
import { getHero } from '../core/ecs'
import { damp } from '../core/math'
import { biomeAt } from '../world/biomes'
import { WorldRenderer } from '../world/WorldRenderer'
import { HeroRig } from '../hero/HeroRig'
import { useStore } from '../state/store'

// Offset caméra fixe : pitch ≈ −30° (atan(11/19)), yaw nul. Ne tourne JAMAIS.
const CAM_OFFSET = { x: 0, y: 11, z: 19 }
// Raideur du suivi : bas = traîne doucement derrière le héros.
const CAM_FOLLOW = 4
// Direction du soleil, constante ; sa position suit le héros pour que la
// zone couverte par la shadow camera reste centrée sur l'action.
const SUN_OFFSET = { x: 10, y: 16, z: 8 }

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

/** L'unique DirectionalLight : ombres douces, cadrée en permanence sur le héros. */
function SunLight() {
  const light = useRef<DirectionalLight>(null)
  const target = useMemo(() => new Object3D(), [])

  useFrame(() => {
    const hero = getHero()
    const sun = light.current
    if (!sun) return
    sun.position.set(
      hero.position.x + SUN_OFFSET.x,
      hero.position.y + SUN_OFFSET.y,
      hero.position.z + SUN_OFFSET.z,
    )
    target.position.set(hero.position.x, hero.position.y, hero.position.z)
    target.updateMatrixWorld()
  })

  return (
    <>
      <directionalLight
        ref={light}
        castShadow
        intensity={1.4}
        position={[SUN_OFFSET.x, SUN_OFFSET.y, SUN_OFFSET.z]}
        target={target}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-camera-near={1}
        shadow-camera-far={60}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <primitive object={target} />
    </>
  )
}

export function Scene() {
  const biomeIndex = useStore((s) => s.biomeIndex)
  const palette = biomeAt(biomeIndex).palette

  return (
    <>
      {/* Ciel + fog assortis, pilotés par la palette du biome courant */}
      <color attach="background" args={[palette.sky]} />
      <fog attach="fog" args={[palette.sky, 30, 90]} />

      {/* Fill hémisphérique teinté ciel/sol + 1 seul soleil directionnel */}
      <hemisphereLight args={[palette.sky, palette.ground, 0.6]} />
      <SunLight />

      <GameLoop />
      <FollowCamera />
      <WorldRenderer />
      <HeroRig />
    </>
  )
}
