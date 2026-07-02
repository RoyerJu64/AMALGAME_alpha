// Passe de pixelisation — la signature visuelle du projet (CLAUDE.md §1) :
// la scène 3D est rendue en gros pixels nets (blocs de `granularity` px).
// granularity <= 1 → passe désactivée, rendu HD natif.

import { EffectComposer, Pixelation } from '@react-three/postprocessing'
import { useStore } from '../state/store'

export function PixelPass() {
  const granularity = useStore((s) => s.pixelGranularity)
  if (granularity <= 1) return null
  return (
    <EffectComposer multisampling={0}>
      <Pixelation granularity={granularity} />
    </EffectComposer>
  )
}
