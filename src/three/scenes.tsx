import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, Float } from '@react-three/drei'
import type { Group } from 'three'
import { Dog, Cat, Rabbit, type PointerRef } from './models/Characters'
import type { Expression } from './Face'
import { Blob, Ground, P } from './kit'
import {
  Paw,
  Bone,
  Capsule,
  Heart,
  Sparkle,
  Stethoscope,
  Syringe,
  Tooth,
  Siren,
  Bandage,
  Calendar,
  Bubble,
  Ball,
  Sprout,
} from './models/Objects'

export interface CameraSpec {
  position: [number, number, number]
  target: [number, number, number]
  fov: number
}

/** Hero camera — shared by the live canvas and the pre-rendered poster. */
export const HERO_CAMERA: CameraSpec = { position: [0, 2.2, 9.4], target: [0.08, 1.86, 0], fov: 30 }
export const HERO_ASPECT = 10 / 11

/** Floats when live, sits still when rendered as a poster. */
function Drift({
  live,
  children,
  speed = 1.4,
  intensity = 1,
}: {
  live?: boolean
  children: ReactNode
  speed?: number
  intensity?: number
}) {
  if (!live) return <>{children}</>
  return (
    <Float speed={speed} rotationIntensity={0.5 * intensity} floatIntensity={0.9 * intensity} floatingRange={[-0.08, 0.08]}>
      {children}
    </Float>
  )
}

/** Moves a layer opposite to the pointer — depth parallax. */
function Parallax({ pointer, depth, children }: { pointer?: PointerRef; depth: number; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!ref.current || !pointer?.current) return
    const k = 1 - Math.pow(0.004, dt)
    ref.current.position.x += (pointer.current.x * depth - ref.current.position.x) * k
    ref.current.position.y += (pointer.current.y * depth * 0.6 - ref.current.position.y) * k
  })
  return <group ref={ref}>{children}</group>
}

/** Floating props shouldn't stain the characters with their shadows. */
function NoCast({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null)
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      o.castShadow = false
    })
  })
  return <group ref={ref}>{children}</group>
}

function Pebble({ color, ...p }: { color: string; position: [number, number, number]; scale: number }) {
  return <Blob color={color} kind="soft" {...p} />
}

export function HeroComposition({ live, pointer }: { live?: boolean; pointer?: PointerRef }) {
  return (
    <group>
      <Dog position={[-0.74, 0, 0.25]} rotation={[0, 0.32, 0]} live={live} pointer={pointer} expression="happy" />
      <Cat
        position={[1.0, 0, -0.3]}
        rotation={[0, -0.38, 0]}
        scale={0.96}
        live={live}
        pointer={pointer}
        phase={1.7}
        attention={0.8}
      />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.42} scale={9} blur={2.6} far={3} resolution={512} color="#4d5d4a" />
      <Ground />

      <NoCast>
      <Parallax pointer={live ? pointer : undefined} depth={0.16}>
        <Drift live={live}>
          <Paw position={[-1.6, 3.6, -0.4]} rotation={[0.2, 0.4, 0.35]} scale={0.55} />
        </Drift>
        <Drift live={live} speed={1.1}>
          <Heart position={[1.7, 3.75, 0.1]} rotation={[0.1, -0.45, -0.2]} scale={0.38} />
        </Drift>
      </Parallax>
      <Parallax pointer={live ? pointer : undefined} depth={-0.2}>
        <Drift live={live} speed={1.7}>
          <Bone position={[1.5, 2.3, 0.7]} rotation={[0.4, -0.3, 0.7]} scale={0.42} />
        </Drift>
        <Drift live={live} speed={1.3}>
          <Capsule position={[-1.72, 1.55, 0.7]} rotation={[0.3, 0.2, -0.85]} scale={0.48} />
        </Drift>
        <Drift live={live} speed={2} intensity={0.6}>
          <Sparkle position={[0.15, 4.15, -0.6]} rotation={[0, 0.3, 0.15]} scale={0.16} />
          <Sparkle position={[-2.1, 2.85, 0.2]} rotation={[0, -0.2, 0.3]} scale={0.09} color={P.peach} />
          <Pebble color={P.mint} position={[1.95, 2.95, -0.8]} scale={0.13} />
          <Pebble color={P.sun} position={[-0.9, 4.3, -1]} scale={0.08} />
          <Pebble color={P.peach} position={[1.75, 0.22, 1.2]} scale={0.1} />
        </Drift>
      </Parallax>
      </NoCast>
    </group>
  )
}

export function DuoComposition() {
  return (
    <group>
      <Dog position={[-0.85, 0, 0.1]} rotation={[0, 0.42, 0]} expression="excited" />
      <Cat position={[0.95, 0, -0.1]} rotation={[0, -0.42, 0]} scale={0.95} expression="happy" />
      <Heart position={[0.05, 3.05, -0.2]} rotation={[0, 0, 0.1]} scale={0.36} />
      <Sparkle position={[-1.65, 3.0, 0]} scale={0.13} />
      <Sparkle position={[1.85, 2.7, 0]} scale={0.09} color={P.peach} />
      <Ball position={[1.75, 0.3, 1.0]} scale={0.48} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.4} scale={9} blur={2.6} far={3} resolution={512} color="#6b4a3a" />
      <Ground />
    </group>
  )
}

export function AboutComposition() {
  return (
    <group>
      <Dog position={[-0.2, 0, 0]} rotation={[0, 0.25, 0]} expression="curious" />
      <Ball position={[1.25, 0.33, 0.8]} scale={0.5} rotation={[0.3, 0.5, 0]} />
      <Heart position={[1.1, 2.85, 0]} rotation={[0, -0.3, 0.2]} scale={0.3} />
      <ContactShadows position={[0, 0.001, 0]} opacity={0.5} scale={7} blur={2.4} far={3} resolution={512} color="#0e231b" />
      <Ground />
    </group>
  )
}

/* ─── Registry of pre-rendered assets ────────────────────────────────────── */

export interface RenderSpec {
  w: number
  h: number
  camera: CameraSpec
  node: ReactNode
  shadows?: boolean
}

const BUST: Record<'dog' | 'cat' | 'rabbit', CameraSpec> = {
  dog: { position: [0, 2.05, 6.0], target: [0, 1.78, 0], fov: 25 },
  cat: { position: [0, 2.0, 6.0], target: [0, 1.74, 0], fov: 25 },
  rabbit: { position: [0, 2.0, 6.0], target: [0, 1.66, 0], fov: 27 },
}
const FULL: CameraSpec = { position: [0, 1.7, 8.6], target: [0, 1.25, 0], fov: 25 }
const OBJ: CameraSpec = { position: [0, 0.5, 6], target: [0, 0, 0], fov: 25 }

const species = { dog: Dog, cat: Cat, rabbit: Rabbit }
const expressions: Expression[] = ['neutral', 'happy', 'curious', 'worried', 'excited']

const ground = (
  <>
  <ContactShadows position={[0, 0.001, 0]} opacity={0.35} scale={6} blur={2.4} far={2.5} resolution={512} color="#4d5d4a" />
    <Ground />
  </>
)

export const renders: Record<string, RenderSpec> = {
  'hero-poster': {
    w: 1000,
    h: 1100,
    camera: HERO_CAMERA,
    node: <HeroComposition />,
  },
  duo: { w: 1200, h: 900, camera: { position: [0, 1.9, 8.3], target: [0.12, 1.5, 0], fov: 27 }, node: <DuoComposition /> },
  about: { w: 900, h: 1080, camera: { position: [0, 1.9, 8.4], target: [0.3, 1.45, 0], fov: 27 }, node: <AboutComposition /> },
  paw: { w: 480, h: 480, camera: OBJ, node: <Paw rotation={[0.15, 0.35, 0.25]} scale={1.1} /> },
  bone: { w: 480, h: 480, camera: OBJ, node: <Bone rotation={[0.4, -0.3, 0.6]} scale={0.95} /> },
  capsule: { w: 480, h: 480, camera: OBJ, node: <Capsule rotation={[0.3, 0.2, -0.8]} scale={1.2} /> },
  heart: { w: 560, h: 560, camera: OBJ, node: <Heart rotation={[0.1, -0.4, -0.15]} scale={0.95} /> },
  stethoscope: { w: 720, h: 720, camera: OBJ, node: <Stethoscope rotation={[0.15, 0.3, -0.15]} scale={0.92} /> },
  syringe: { w: 720, h: 720, camera: OBJ, node: <Syringe rotation={[0.25, 0.2, -0.75]} scale={0.88} /> },
  tooth: { w: 720, h: 720, camera: OBJ, node: <Tooth rotation={[0.1, -0.35, 0.12]} scale={1.05} /> },
  siren: { w: 720, h: 720, camera: OBJ, node: <Siren rotation={[0.28, 0.3, 0]} scale={1.05} position={[0, -0.1, 0]} /> },
  bandage: { w: 720, h: 720, camera: OBJ, node: <Bandage rotation={[0.35, -0.35, 0.1]} scale={0.95} /> },
  calendar: { w: 720, h: 720, camera: OBJ, node: <Calendar rotation={[0.15, -0.4, 0.08]} scale={1.05} /> },
  bubble: { w: 560, h: 560, camera: OBJ, node: <Bubble rotation={[0.15, 0.35, 0.05]} scale={0.95} /> },
  ball: { w: 560, h: 560, camera: OBJ, node: <Ball rotation={[0.2, 0.4, 0.1]} scale={1.02} /> },
  sprout: { w: 560, h: 560, camera: OBJ, node: <Sprout rotation={[0.18, 0.4, 0]} scale={1.1} position={[0, -0.05, 0]} /> },
}

for (const [name, Comp] of Object.entries(species)) {
  const key = name as keyof typeof species
  renders[`${name}-full`] = {
    w: 520,
    h: 600,
    camera: FULL,
    node: (
      <>
        <Comp expression="happy" rotation={[0, 0.25, 0]} />
        {ground}
      </>
    ),
  }
  for (const e of expressions) {
    renders[`${name}-${e}`] = {
      w: 440,
      h: 440,
      camera: BUST[key],
      node: <Comp expression={e} rotation={[0, 0.12, 0]} />,
    }
  }
}
