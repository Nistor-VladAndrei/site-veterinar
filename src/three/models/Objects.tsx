import { useMemo } from 'react'
import * as THREE from 'three'
import type { ThreeElements } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Blob, Pill, Tube, P, mat, G } from '../kit'

type GroupProps = ThreeElements['group']

function useExtrude(
  build: () => THREE.Shape,
  opts: THREE.ExtrudeGeometryOptions,
  deps: unknown[] = [],
) {
  return useMemo(() => {
    const g = new THREE.ExtrudeGeometry(build(), { curveSegments: 48, ...opts })
    g.center()
    g.computeVertexNormals()
    return g
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/* ─── Paw ────────────────────────────────────────────────────────────────── */
export function Paw({ color = P.peach, ...props }: GroupProps & { color?: string }) {
  return (
    <group {...props}>
      <Blob color={color} position={[0, -0.18, 0]} scale={[0.46, 0.36, 0.2]} />
      <Blob color={color} position={[-0.2, -0.3, 0]} scale={[0.28, 0.25, 0.19]} />
      <Blob color={color} position={[0.2, -0.3, 0]} scale={[0.28, 0.25, 0.19]} />
      {(
        [
          [-0.5, 0.22, 0.35],
          [-0.18, 0.46, 0.1],
          [0.18, 0.46, -0.1],
          [0.5, 0.22, -0.35],
        ] as const
      ).map(([x, y, r]) => (
        <Blob key={x} color={color} position={[x, y, 0]} rotation={[0, 0, r]} scale={[0.17, 0.21, 0.17]} />
      ))}
    </group>
  )
}

/* ─── Bone ───────────────────────────────────────────────────────────────── */
export function Bone({ color = P.sun, ...props }: GroupProps & { color?: string }) {
  return (
    <group {...props}>
      <Pill color={color} r={0.15} len={1.05} rotation={[0, 0, Math.PI / 2]} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sy) => (
          <Blob key={`${sx}${sy}`} color={color} position={[0.64 * sx, 0.15 * sy, 0]} scale={0.21} />
        )),
      )}
    </group>
  )
}

/* ─── Capsule pill ───────────────────────────────────────────────────────── */
export function Capsule(props: GroupProps) {
  return (
    <group {...props}>
      <Pill color={P.peachDeep} kind="soft" r={0.26} len={0.5} position={[0, 0.25, 0]} />
      <Pill color={P.white} kind="soft" r={0.26} len={0.5} position={[0, -0.25, 0]} />
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat(P.white, 'soft')}>
        <torusGeometry args={[0.262, 0.018, 12, 48]} />
      </mesh>
    </group>
  )
}

/* ─── Heart ──────────────────────────────────────────────────────────────── */
function heartShape() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.9)
  s.bezierCurveTo(-0.15, -0.75, -1, -0.25, -1, 0.25)
  s.bezierCurveTo(-1, 0.78, -0.42, 0.98, 0, 0.55)
  s.bezierCurveTo(0.42, 0.98, 1, 0.78, 1, 0.25)
  s.bezierCurveTo(1, -0.25, 0.15, -0.75, 0, -0.9)
  return s
}
export function Heart({ color = P.peachDeep, ...props }: GroupProps & { color?: string }) {
  const geo = useExtrude(heartShape, {
    depth: 0.2,
    bevelEnabled: true,
    bevelThickness: 0.28,
    bevelSize: 0.22,
    bevelSegments: 14,
  })
  return (
    <group {...props}>
      <mesh geometry={geo} material={mat(color, 'soft')} scale={0.62} castShadow receiveShadow />
    </group>
  )
}

/* ─── Sparkle (4-point star) ────────────────────────────────────────────── */
function sparkleShape() {
  const s = new THREE.Shape()
  s.moveTo(0, 1)
  s.quadraticCurveTo(0.12, 0.12, 1, 0)
  s.quadraticCurveTo(0.12, -0.12, 0, -1)
  s.quadraticCurveTo(-0.12, -0.12, -1, 0)
  s.quadraticCurveTo(-0.12, 0.12, 0, 1)
  return s
}
export function Sparkle({ color = P.sun, ...props }: GroupProps & { color?: string }) {
  const geo = useExtrude(sparkleShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 8,
  })
  return (
    <group {...props}>
      <mesh geometry={geo} material={mat(color, 'soft')} castShadow />
    </group>
  )
}

/* ─── Stethoscope ────────────────────────────────────────────────────────── */
export function Stethoscope(props: GroupProps) {
  const r = 0.058
  return (
    <group {...props}>
      <group position={[-0.25, 0, 0]}>
        {[-1, 1].map((s) => (
          <group key={s}>
            <Tube
              color={P.forest}
              radius={r}
              points={[
                [0.34 * s, 1.0, 0.12],
                [0.4 * s, 0.78, 0.06],
                [0.3 * s, 0.42, 0.02],
                [0.06 * s, 0.14, 0],
              ]}
            />
            <Blob color={P.sun} kind="soft" position={[0.31 * s, 1.06, 0.15]} scale={0.1} />
          </group>
        ))}
        <Blob color={P.forest} position={[0, 0.1, 0]} scale={0.1} />
        <Tube
          color={P.forest}
          radius={r * 1.1}
          points={[
            [0, 0.08, 0],
            [0.02, -0.3, 0.08],
            [0.25, -0.7, 0.08],
            [0.7, -0.72, 0.04],
            [0.92, -0.38, 0],
            [0.92, -0.12, 0],
          ]}
        />
        {/* chest piece */}
        <group position={[0.92, -0.02, 0.06]} rotation={[0.25, -0.2, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={mat(P.sun, 'soft')} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.14, 48]} />
          </mesh>
          <mesh material={mat(P.forestDeep, 'soft')} position={[0, 0, 0.07]}>
            <torusGeometry args={[0.28, 0.04, 16, 48]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.075]} material={mat(P.white, 'soft')}>
            <cylinderGeometry args={[0.24, 0.24, 0.02, 48]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

/* ─── Syringe (friendly, blunt) ─────────────────────────────────────────── */
export function Syringe(props: GroupProps) {
  return (
    <group {...props}>
      <mesh material={mat(P.mint, 'soft')} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.22, 1.1, 48]} />
      </mesh>
      <mesh material={mat(P.peach, 'soft')} position={[0, -0.28, 0]}>
        <cylinderGeometry args={[0.226, 0.226, 0.5, 48]} />
      </mesh>
      {[0.06, 0.2, 0.34].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat(P.forest, 'soft')}>
          <torusGeometry args={[0.226, 0.014, 8, 48]} />
        </mesh>
      ))}
      <Blob color={P.mint} kind="soft" position={[0, 0.55, 0]} scale={[0.22, 0.05, 0.22]} />
      <Pill color={P.forest} r={0.075} len={0.6} position={[0, 0.58, 0]} rotation={[0, 0, Math.PI / 2]} />
      <mesh position={[0, 0.84, 0]} material={mat(P.white, 'soft')} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.5, 24]} />
      </mesh>
      <Blob color={P.forest} kind="soft" position={[0, 1.1, 0]} scale={[0.21, 0.06, 0.21]} />
      <mesh position={[0, -0.64, 0]} material={mat(P.mint, 'soft')} castShadow>
        <cylinderGeometry args={[0.22, 0.07, 0.18, 48]} />
      </mesh>
      <mesh position={[0, -0.86, 0]} material={mat('#C9D6D0', 'soft')}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 12]} />
      </mesh>
    </group>
  )
}

/* ─── Tooth ──────────────────────────────────────────────────────────────── */
export function Tooth(props: GroupProps) {
  const c = P.white
  return (
    <group {...props}>
      <Blob color={c} kind="soft" position={[-0.22, 0.3, 0]} scale={[0.36, 0.4, 0.36]} />
      <Blob color={c} kind="soft" position={[0.22, 0.3, 0]} scale={[0.36, 0.4, 0.36]} />
      <Blob color={c} kind="soft" position={[0, 0.14, 0]} scale={[0.48, 0.44, 0.38]} />
      {[-1, 1].map((s) => (
        <Blob
          key={s}
          color={c}
          kind="soft"
          position={[0.2 * s, -0.3, 0]}
          rotation={[0, 0, 0.18 * s]}
          scale={[0.17, 0.46, 0.18]}
        />
      ))}
      <Sparkle position={[0.62, 0.7, 0.2]} scale={0.17} rotation={[0, 0, 0.2]} />
      <Sparkle position={[-0.62, 0.05, 0.25]} scale={0.1} color={P.peach} />
    </group>
  )
}

/* ─── Siren / beacon (emergencies) ──────────────────────────────────────── */
export function Siren(props: GroupProps) {
  const dome = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: P.peachDeep,
        emissive: new THREE.Color('#ff7a5c'),
        emissiveIntensity: 0.22,
        roughness: 0.22,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
    [],
  )
  return (
    <group {...props}>
      <mesh position={[0, -0.32, 0]} material={mat(P.forest, 'soft')} castShadow receiveShadow>
        <cylinderGeometry args={[0.62, 0.68, 0.26, 64]} />
      </mesh>
      <Blob color={P.forest} kind="soft" position={[0, -0.45, 0]} scale={[0.68, 0.1, 0.68]} />
      <mesh position={[0, -0.19, 0]} material={dome} scale={[1, 1.12, 1]} castShadow>
        <sphereGeometry args={[0.52, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <Blob color={P.white} kind="glow" position={[-0.18, 0.22, 0.36]} scale={[0.07, 0.12, 0.04]} rotation={[0, 0, 0.5]} castShadow={false} />
      {[-0.75, 0, 0.75].map((a) => (
        <Pill
          key={a}
          color={P.sun}
          kind="soft"
          r={0.06}
          len={0.18}
          position={[Math.sin(a) * 0.95, -0.15 + Math.cos(a) * 0.95, 0]}
          rotation={[0, 0, -a]}
        />
      ))}
    </group>
  )
}

/* ─── Bandage (crossed plasters) ─────────────────────────────────────────── */
function stadium(w: number, h: number) {
  const s = new THREE.Shape()
  const r = h / 2
  s.absarc(-w / 2 + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false)
  s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false)
  return s
}
function roundRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  s.moveTo(-w / 2 + r, -h / 2)
  s.lineTo(w / 2 - r, -h / 2)
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
  s.lineTo(w / 2, h / 2 - r)
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
  s.lineTo(-w / 2 + r, h / 2)
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
  s.lineTo(-w / 2, -h / 2 + r)
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)
  return s
}

function Plaster({ color = '#F3C7A2', ...props }: GroupProps & { color?: string }) {
  const strip = useExtrude(() => stadium(1.75, 0.52), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 6,
  })
  const pad = useExtrude(() => roundRect(0.52, 0.4, 0.1), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 6,
  })
  return (
    <group {...props}>
      <mesh geometry={strip} material={mat(color, 'soft')} castShadow receiveShadow />
      <mesh geometry={pad} material={mat(P.white, 'soft')} position={[0, 0, 0.07]} castShadow />
      {[-1, 1].map((s) =>
        [-0.1, 0.1].map((y) =>
          [0.48, 0.64].map((x) => (
            <mesh
              key={`${s}${x}${y}`}
              geometry={G.sphereLo}
              material={mat('#DC9D77', 'soft')}
              position={[x * s, y, 0.06]}
              scale={[0.025, 0.025, 0.01]}
            />
          )),
        ),
      )}
    </group>
  )
}
export function Bandage(props: GroupProps) {
  return (
    <group {...props}>
      <Plaster rotation={[0, 0, Math.PI / 4]} position={[0, 0, -0.06]} color="#EEBD98" />
      <Plaster rotation={[0, 0, -Math.PI / 4]} position={[0, 0, 0.06]} />
    </group>
  )
}

/* ─── Calendar with a check ─────────────────────────────────────────────── */
export function Calendar(props: GroupProps) {
  return (
    <group {...props}>
      <RoundedBox args={[1.3, 1.25, 0.2]} radius={0.1} smoothness={5} material={mat(P.white, 'soft')} castShadow receiveShadow />
      <RoundedBox args={[1.3, 0.34, 0.24]} radius={0.1} smoothness={5} position={[0, 0.46, 0.01]} material={mat(P.forest, 'soft')} castShadow />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0.32 * s, 0.66, 0]} rotation={[0, Math.PI / 2, 0]} material={mat(P.sun, 'soft')} castShadow>
          <torusGeometry args={[0.11, 0.045, 16, 32]} />
        </mesh>
      ))}
      {[-0.36, -0.12, 0.12, 0.36].map((x) => (
        <Blob key={x} color={P.mint} kind="soft" position={[x, 0.12, 0.1]} scale={[0.07, 0.07, 0.02]} castShadow={false} />
      ))}
      <Tube
        color={P.peachDeep}
        kind="soft"
        radius={0.07}
        points={[
          [-0.3, -0.18, 0.14],
          [-0.12, -0.36, 0.16],
          [0.08, -0.16, 0.16],
          [0.32, 0.08, 0.14],
        ]}
      />
    </group>
  )
}

/* ─── Speech bubble ─────────────────────────────────────────────────────── */
export function Bubble(props: GroupProps) {
  const body = useExtrude(() => roundRect(1.5, 1.0, 0.45), {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.1,
    bevelSegments: 10,
  })
  const tail = useExtrude(
    () => {
      const s = new THREE.Shape()
      s.moveTo(-0.15, 0.2)
      s.quadraticCurveTo(-0.1, -0.15, -0.4, -0.32)
      s.quadraticCurveTo(0.05, -0.3, 0.2, 0.15)
      s.lineTo(-0.15, 0.2)
      return s
    },
    { depth: 0.18, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.08, bevelSegments: 8 },
  )
  return (
    <group {...props}>
      <mesh geometry={body} material={mat(P.white, 'soft')} castShadow receiveShadow />
      <mesh geometry={tail} material={mat(P.white, 'soft')} position={[-0.4, -0.52, 0]} castShadow />
      {[-0.34, 0, 0.34].map((x) => (
        <Blob key={x} color={P.forest} kind="soft" position={[x, 0, 0.26]} scale={[0.11, 0.11, 0.06]} />
      ))}
    </group>
  )
}

/* ─── Toy ball ───────────────────────────────────────────────────────────── */
export function Ball(props: GroupProps) {
  return (
    <group {...props}>
      <Blob color={P.sun} kind="soft" scale={0.62} />
      <mesh rotation={[0.4, 0, 0.3]} material={mat(P.forest, 'soft')} castShadow>
        <torusGeometry args={[0.62, 0.07, 16, 64]} />
      </mesh>
      <mesh rotation={[0.4, Math.PI / 2, 0.3]} material={mat(P.peachDeep, 'soft')} castShadow>
        <torusGeometry args={[0.62, 0.07, 16, 64]} />
      </mesh>
    </group>
  )
}

/* ─── Sprout in a pot (prevention) ─────────────────────────────────────── */
function leafShape() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(0.38, 0.3, 0, 0.8)
  s.quadraticCurveTo(-0.38, 0.3, 0, 0)
  return s
}
export function Sprout(props: GroupProps) {
  const leaf = useExtrude(leafShape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 8,
  })
  return (
    <group {...props}>
      <mesh position={[0, -0.45, 0]} material={mat(P.peachDeep)} castShadow receiveShadow>
        <cylinderGeometry args={[0.44, 0.32, 0.6, 48]} />
      </mesh>
      <mesh position={[0, -0.15, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat(P.peachDeep)} castShadow>
        <torusGeometry args={[0.44, 0.08, 16, 48]} />
      </mesh>
      <Blob color="#7A5644" position={[0, -0.16, 0]} scale={[0.4, 0.06, 0.4]} />
      <Tube
        color={P.forest}
        radius={0.05}
        points={[
          [0, -0.15, 0],
          [0.03, 0.15, 0],
          [-0.02, 0.42, 0],
        ]}
      />
      <mesh geometry={leaf} material={mat(P.sage, 'soft')} position={[-0.3, 0.52, 0]} rotation={[0, 0, 1.0]} castShadow />
      <mesh geometry={leaf} material={mat(P.forest, 'soft')} position={[0.26, 0.6, 0]} rotation={[0, 0, -0.9]} scale={0.85} castShadow />
    </group>
  )
}
