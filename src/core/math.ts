export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

/**
 * Lissage exponentiel indépendant du framerate.
 * `lambda` : raideur (plus haut = plus réactif). À utiliser pour tout
 * mouvement "doux" (caméra, vélocité) plutôt qu'un lerp à t fixe.
 */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return lerp(current, target, 1 - Math.exp(-lambda * dt))
}

const TAU = Math.PI * 2

/** damp() pour un angle en radians : rejoint la cible par le plus court chemin. */
export function dampAngle(current: number, target: number, lambda: number, dt: number): number {
  let delta = (target - current) % TAU
  if (delta > Math.PI) delta -= TAU
  else if (delta < -Math.PI) delta += TAU
  return current + delta * (1 - Math.exp(-lambda * dt))
}
