/**
 * Shared building blocks for the Afrem clay world:
 * a palette, cached geometries/materials, a lighting rig and a few
 * primitives every model is composed of.
 */
import * as THREE from 'three'
import { useMemo } from 'react'
import { Environment, Lightformer } from '@react-three/drei'
import type { ThreeElements } from '@react-three/fiber'

export const P = {
  cream: '#FBF3E6',
  creamWarm: '#F6E7D2',
  tan: '#E3A46F',
  tanDeep: '#B9714A',
  forest: '#2D5A49',
  forestDeep: '#244A3C',
  sage: '#A9C1A2',
  mint: '#D3E5D1',
  peach: '#F2AE95',
  peachDeep: '#EC8E74',
  sun: '#F4D27A',
  slate: '#727F78',
  slateDeep: '#5C6862',
  bunny: '#EEDFCB',
  pink: '#E8948A',
  ink: '#2A2622',
  white: '#FFFDF8',
}

/* ─── geometry cache ─────────────────────────────────────────────────────── */

export const G = {
  sphere: new THREE.SphereGeometry(1, 48, 32),
  sphereLo: new THREE.SphereGeometry(1, 24, 16),
}

const capsuleCache = new Map<string, THREE.CapsuleGeometry>()
export function capsule(r: number, len: number) {
  const k = `${r}:${len}`
  let g = capsuleCache.get(k)
  if (!g) {
    g = new THREE.CapsuleGeometry(r, len, 12, 32)
    capsuleCache.set(k, g)
  }
  return g
}

/* ─── material cache ─────────────────────────────────────────────────────── */

type MatKind = 'clay' | 'gloss' | 'soft' | 'glow'
const matCache = new Map<string, THREE.Material>()

/** Soft matte "clay" material with a touch of sheen — the house look. */
export function mat(color: string, kind: MatKind = 'clay') {
  const key = `${kind}:${color}`
  let m = matCache.get(key)
  if (m) return m
  switch (kind) {
    case 'gloss':
      m = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
      })
      break
    case 'glow':
      m = new THREE.MeshBasicMaterial({ color, toneMapped: false })
      break
    case 'soft':
      m = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.42,
        clearcoat: 0.35,
        clearcoatRoughness: 0.35,
        sheen: 0.4,
        sheenRoughness: 0.6,
        sheenColor: new THREE.Color('#ffffff'),
      })
      break
    default:
      m = new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.66,
        sheen: 0.55,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color('#fff6ea'),
      })
  }
  matCache.set(key, m)
  return m
}

/* ─── primitives ─────────────────────────────────────────────────────────── */

type MeshProps = Omit<ThreeElements['mesh'], 'material'> & {
  color: string
  kind?: MatKind
}

/** An ellipsoid — the atom of every clay character. */
export function Blob({ color, kind = 'clay', ...props }: MeshProps) {
  return (
    <mesh geometry={G.sphere} material={mat(color, kind)} castShadow receiveShadow {...props} />
  )
}

export function Pill({
  color,
  kind = 'clay',
  r,
  len,
  ...props
}: MeshProps & { r: number; len: number }) {
  return (
    <mesh geometry={capsule(r, len)} material={mat(color, kind)} castShadow receiveShadow {...props} />
  )
}

/** A tube following smooth points, with rounded caps. */
export function Tube({
  points,
  radius,
  color,
  kind = 'clay',
  caps = true,
  ...props
}: Omit<MeshProps, 'geometry'> & {
  points: [number, number, number][]
  radius: number
  caps?: boolean
}) {
  const key = JSON.stringify(points) + radius
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
    return new THREE.TubeGeometry(curve, 64, radius, 20, false)
  }, [key])
  const a = points[0]
  const b = points[points.length - 1]
  return (
    <group {...(props as ThreeElements['group'])}>
      <mesh geometry={geo} material={mat(color, kind)} castShadow receiveShadow />
      {caps && (
        <>
          <mesh geometry={G.sphere} material={mat(color, kind)} position={a} scale={radius} castShadow />
          <mesh geometry={G.sphere} material={mat(color, kind)} position={b} scale={radius} castShadow />
        </>
      )}
    </group>
  )
}

/** Half torus (an arc). Default orientation is "∩". */
export function Arc({
  radius,
  tube,
  color,
  kind = 'gloss',
  arc = Math.PI,
  ...props
}: Omit<MeshProps, 'geometry'> & { radius: number; tube: number; arc?: number }) {
  return (
    <mesh material={mat(color, kind)} {...props}>
      <torusGeometry args={[radius, tube, 16, 40, arc]} />
    </mesh>
  )
}

/* ─── lighting ───────────────────────────────────────────────────────────── */

export function StudioLights({ shadowSize = 1024 }: { shadowSize?: number }) {
  return (
    <>
      <ambientLight intensity={0.12} />
      <hemisphereLight args={['#fff8ec', '#9fb59a', 0.55]} />
      <directionalLight
        position={[4, 7.5, 5.5]}
        intensity={2.3}
        color="#fff6ea"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={5}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={1}
        shadow-camera-far={25}
      />
      <directionalLight position={[-5, 3, -4]} intensity={1.4} color="#ffd4bf" />
      <directionalLight position={[-4, 1.5, 5]} intensity={0.35} color="#e4efe2" />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.2} position={[0, 6, 2]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#fff1e2" position={[-6, 1, 4]} rotation-y={Math.PI / 3} scale={[8, 4, 1]} />
        <Lightformer form="ring" intensity={0.9} color="#e3efe1" position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={5} />
        <Lightformer form="rect" intensity={0.5} color="#f6d8c6" position={[0, -3, 5]} rotation-x={-Math.PI / 3} scale={[10, 3, 1]} />
      </Environment>
    </>
  )
}

/** Invisible floor that only catches the key light's shadow. */
export function Ground({ opacity = 0.16 }: { opacity?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[30, 30]} />
      <shadowMaterial transparent opacity={opacity} color="#2f3d2c" />
    </mesh>
  )
}

export function toneMappingGl(gl: THREE.WebGLRenderer) {
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = 1.02
  gl.outputColorSpace = THREE.SRGBColorSpace
}
