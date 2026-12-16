/**
 * Live hero scene. Lazy-loaded (separate chunk) only on capable desktop
 * devices; everyone else sees the pre-rendered still of the same scene.
 */
import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { Group } from 'three'
import { StudioLights, toneMappingGl } from './kit'
import { HeroComposition, HERO_CAMERA } from './scenes'
import type { PointerRef } from './models/Characters'

function Aim() {
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    camera.lookAt(...HERO_CAMERA.target)
  }, [camera])
  return null
}

function Sway({ pointer, children }: { pointer: PointerRef; children: React.ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current || !pointer.current) return
    const k = 1 - Math.pow(0.01, dt)
    ref.current.rotation.y += (pointer.current.x * 0.07 - ref.current.rotation.y) * k
  })
  return <group ref={ref}>{children}</group>
}

function Ready({ onReady }: { onReady: () => void }) {
  const n = useRef(0)
  useFrame(() => {
    if (++n.current === 3) onReady()
  })
  return null
}

export default function HeroCanvas({
  pointer,
  active,
  onReady,
}: {
  pointer: PointerRef
  active: boolean
  onReady: () => void
}) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      shadows="percentage"
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ fov: HERO_CAMERA.fov, position: HERO_CAMERA.position, near: 0.1, far: 60 }}
      onCreated={({ gl }) => toneMappingGl(gl)}
      aria-hidden="true"
    >
      <Aim />
      <StudioLights shadowSize={1024} />
      <Sway pointer={pointer}>
        <HeroComposition live pointer={pointer} />
      </Sway>
      <Ready onReady={onReady} />
    </Canvas>
  )
}
