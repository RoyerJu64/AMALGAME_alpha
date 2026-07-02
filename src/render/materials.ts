// Matériaux toon partagés + cache de couleurs : UN matériau par couleur,
// réutilisé partout (héros, sol, props) — jamais un matériau par mesh.

import { Color, DataTexture, MeshToonMaterial, RedFormat } from 'three'

let gradientMap: DataTexture | null = null

/** Rampe 3 paliers partagée par tous les toon materials : aplats francs. */
export function getGradientMap(): DataTexture {
  if (!gradientMap) {
    // Palier sombre pas trop dur : les parois de falaise restent lisibles.
    const steps = new Uint8Array([112, 190, 255])
    gradientMap = new DataTexture(steps, steps.length, 1, RedFormat)
    gradientMap.needsUpdate = true
  }
  return gradientMap
}

const cache = new Map<string, MeshToonMaterial>()

export function getToonMaterial(color: string, emissive?: string): MeshToonMaterial {
  const key = emissive ? `${color}|${emissive}` : color
  let material = cache.get(key)
  if (!material) {
    material = new MeshToonMaterial({
      color: new Color(color),
      gradientMap: getGradientMap(),
      ...(emissive ? { emissive: new Color(emissive), emissiveIntensity: 0.45 } : {}),
    })
    cache.set(key, material)
  }
  return material
}
