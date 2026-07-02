import { biomeAt } from '../world/biomes'
import { useStore } from '../state/store'

export function Hud() {
  const seed = useStore((s) => s.seed)
  const biomeIndex = useStore((s) => s.biomeIndex)
  const biome = biomeAt(biomeIndex)
  return (
    <div className="hud">
      AMALGAME · île {biomeIndex + 1} — {biome.name} · seed « {seed} » · ZQSD / flèches · espace = saut · R = respawn
    </div>
  )
}
