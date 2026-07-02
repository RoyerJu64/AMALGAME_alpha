import { Canvas } from '@react-three/fiber'
import { Scene } from './render/Scene'
import { Hud } from './ui/Hud'

export default function App() {
  return (
    <div className="app">
      {/* FOV faible (~30°) : effet maquette/diorama, cf. CLAUDE.md §1 */}
      <Canvas camera={{ fov: 30, near: 0.1, far: 200, position: [0, 11, 19] }}>
        <Scene />
      </Canvas>
      <Hud />
    </div>
  )
}
