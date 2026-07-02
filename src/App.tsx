import { Canvas } from '@react-three/fiber'
import { Scene } from './render/Scene'
import { PixelPass } from './render/PixelPass'
import { Hud } from './ui/Hud'
import { Inventory } from './ui/Inventory'
import { Settings } from './ui/Settings'

export default function App() {
  return (
    <div className="app">
      {/* FOV faible (~30°) : effet maquette/diorama, cf. CLAUDE.md §1.
          `flat` : pas de tone mapping → la palette sort telle quelle. */}
      <Canvas
        flat
        shadows="soft"
        camera={{ fov: 30, near: 0.1, far: 200, position: [0, 11, 19] }}
      >
        <Scene />
        <PixelPass />
      </Canvas>
      <Hud />
      <Inventory />
      <Settings />
    </div>
  )
}
