// Inventaire persistant : ce que le héros a récolté, tous biomes confondus.

import { getElementDef } from '../elements/registry'
import { useStore } from '../state/store'

export function Inventory() {
  const inventory = useStore((s) => s.inventory)
  const entries = Object.entries(inventory).filter(([, count]) => count > 0)
  if (entries.length === 0) return null

  return (
    <div className="inventory">
      {entries.map(([id, count]) => {
        const def = getElementDef(id)
        return (
          <div key={id} className="inventory-item">
            <span className="inventory-dot" style={{ background: def.visual.color }} />
            <span>{def.name}</span>
            <span className="inventory-count">×{count}</span>
          </div>
        )
      })}
    </div>
  )
}
