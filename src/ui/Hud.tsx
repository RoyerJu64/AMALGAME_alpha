import { useStore } from '../state/store'

export function Hud() {
  const seed = useStore((s) => s.seed)
  return (
    <div className="hud">
      AMALGAME · phase 0 · seed « {seed} » · ZQSD / WASD / flèches
    </div>
  )
}
