// Input clavier du héros. Le mouvement lui-même est intégré par
// systems/movementSystem.ts ; ici on ne fait que lire l'état des touches.

export const HERO_MOVE_SPEED = 6 // unités/s
export const HERO_ACCEL = 12 // raideur du lissage de vélocité (damp)

interface Dir {
  x: number
  z: number
}

// e.code = touche PHYSIQUE : 'KeyW' est le Z d'un clavier AZERTY et le W
// d'un QWERTY → ZQSD et WASD marchent tous les deux, plus les flèches.
const KEY_TO_DIR: Record<string, Dir> = {
  KeyW: { x: 0, z: -1 },
  ArrowUp: { x: 0, z: -1 },
  KeyS: { x: 0, z: 1 },
  ArrowDown: { x: 0, z: 1 },
  KeyA: { x: -1, z: 0 },
  ArrowLeft: { x: -1, z: 0 },
  KeyD: { x: 1, z: 0 },
  ArrowRight: { x: 1, z: 0 },
}

const pressed = new Set<string>()

/** Attache les listeners clavier. Retourne le cleanup (compatible useEffect). */
export function initInput(): () => void {
  const onKeyDown = (e: KeyboardEvent) => {
    if (KEY_TO_DIR[e.code]) {
      e.preventDefault()
      pressed.add(e.code)
    }
  }
  const onKeyUp = (e: KeyboardEvent) => {
    pressed.delete(e.code)
  }
  const onBlur = () => {
    pressed.clear()
  }

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('blur', onBlur)
  return () => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('blur', onBlur)
    pressed.clear()
  }
}

/** Direction de déplacement demandée, normalisée (diagonales pas plus rapides). */
export function readMoveInput(): Dir {
  let x = 0
  let z = 0
  for (const code of pressed) {
    const dir = KEY_TO_DIR[code]
    if (dir) {
      x += dir.x
      z += dir.z
    }
  }
  const len = Math.hypot(x, z)
  if (len > 1) {
    x /= len
    z /= len
  }
  return { x, z }
}
