// Wrappers simplex-noise, seedés via core/rng : même seedKey ⇒ même champ.

import { createNoise2D } from 'simplex-noise'
import type { NoiseFunction2D } from 'simplex-noise'
import { createRng } from '../core/rng'

export function makeNoise2D(seedKey: string): NoiseFunction2D {
  return createNoise2D(createRng(seedKey))
}
