import { useMemo, useRef, type RefObject } from 'react'
import { useFrame, type ThreeElements } from '@react-three/fiber'
import * as THREE from 'three'
import { Blob, Pill, Tube, P, mat } from '../kit'
import { Face, type Expression } from '../Face'

export type PointerRef = RefObject<{ x: number; y: number }>

type CharacterProps = ThreeElements['group'] & {
  expression?: Expression
  live?: boolean
  pointer?: PointerRef
  /** Phase offset so two characters never move in sync. */
  phase?: number
  /** How strongly the head follows the pointer. */
  attention?: number
}

const headPose: Record<Expression, [number, number, number]> = {
  neutral: [0, 0, 0],
  happy: [-0.06, 0, -0.08],
  curious: [0.02, 0.08, 0.22],
  worried: [0.16, 0, -0.04],
  excited: [-0.14, 0, 0.06],
}

/** Breathing, wagging and gentle look-at — shared by every character. */
function useLife(
  live: boolean | undefined,
  pointer: PointerRef | undefined,
  expression: Expression,
  phase: number,
  attention: number,
) {
  const body = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const tail = useRef<THREE.Group>(null)
  const base = headPose[expression]

  useFrame((state, dt) => {
    if (!live) return
    const t = state.clock.elapsedTime + phase
    if (body.current) body.current.scale.y = 1 + Math.sin(t * 1.8) * 0.012
    if (tail.current) tail.current.rotation.y = Math.sin(t * 7.5) * 0.32
    if (head.current) {
      const px = pointer?.current?.x ?? 0
      const py = pointer?.current?.y ?? 0
      const k = 1 - Math.pow(0.002, dt)
      const tx = base[0] - py * 0.28 * attention + Math.sin(t * 0.9) * 0.02
      const ty = base[1] + px * 0.5 * attention
      const tz = base[2] + Math.sin(t * 0.7) * 0.03 - px * 0.08 * attention
      head.current.rotation.x += (tx - head.current.rotation.x) * k
      head.current.rotation.y += (ty - head.current.rotation.y) * k
      head.current.rotation.z += (tz - head.current.rotation.z) * k
    }
  })
  return { body, head, tail, base }
}

/* ─── DOG ────────────────────────────────────────────────────────────────── */

export function Dog({
  expression = 'neutral',
  live,
  pointer,
  phase = 0,
  attention = 1,
  ...props
}: CharacterProps) {
  const { body, head, tail, base } = useLife(live, pointer, expression, phase, attention)
  const earLift =
    expression === 'curious' ? [0.6, 0.05] : expression === 'excited' ? [0.35, 0.35] : [0, 0]
  const earBack = expression === 'worried' ? 0.5 : 0

  return (
    <group {...props}>
      <group ref={body}>
        {/* torso */}
        <Blob color={P.tan} position={[0, 0.62, -0.1]} scale={[0.78, 0.62, 0.72]} />
        <Blob color={P.tan} position={[0, 1.1, 0.1]} scale={[0.58, 0.66, 0.52]} />
        <Blob color={P.cream} position={[0, 1.04, 0.42]} scale={[0.34, 0.46, 0.22]} />
        {/* front legs */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <Pill color={P.tan} r={0.13} len={0.55} position={[0.24 * s, 0.48, 0.42]} />
            <Blob color={P.cream} position={[0.24 * s, 0.1, 0.52]} scale={[0.17, 0.11, 0.21]} />
            {/* hind legs */}
            <Blob color={P.tan} position={[0.55 * s, 0.42, 0]} scale={[0.3, 0.38, 0.48]} />
            <Blob color={P.cream} position={[0.6 * s, 0.09, 0.36]} scale={[0.17, 0.1, 0.24]} />
          </group>
        ))}
        {/* tail */}
        <group ref={tail} position={[0, 0.38, -0.72]}>
          <Tube
            color={P.tan}
            radius={0.085}
            points={[
              [0, 0, 0],
              [0.05, 0.22, -0.18],
              [0.16, 0.5, -0.22],
              [0.22, 0.72, -0.12],
            ]}
          />
          <Blob color={P.cream} position={[0.22, 0.74, -0.11]} scale={0.1} />
        </group>
        {/* collar */}
        <mesh
          position={[0, 1.5, 0.12]}
          rotation={[Math.PI / 2 + 0.32, 0, 0]}
          material={mat(P.forest, 'soft')}
          castShadow
        >
          <torusGeometry args={[0.37, 0.075, 20, 64]} />
        </mesh>
        <mesh
          position={[0, 1.3, 0.54]}
          rotation={[Math.PI / 2 - 0.3, 0, 0]}
          material={mat(P.sun, 'soft')}
          castShadow
        >
          <cylinderGeometry args={[0.1, 0.1, 0.045, 40]} />
        </mesh>
      </group>

      {/* head */}
      <group position={[0, 2.06, 0.22]}>
        <group ref={head} rotation={base}>
          <Blob color={P.tan} scale={[0.62, 0.56, 0.56]} />
          <Blob color={P.cream} position={[0, 0.08, 0.44]} scale={[0.09, 0.3, 0.12]} />
          <Blob color={P.cream} position={[0, -0.16, 0.42]} scale={[0.32, 0.24, 0.27]} />
          <Blob color={P.ink} kind="gloss" position={[0, -0.06, 0.68]} scale={[0.12, 0.085, 0.08]} />
          {/* ears */}
          {[-1, 1].map((s, i) => (
            <group
              key={s}
              position={[0.5 * s, 0.24, 0]}
              rotation={[earBack, 0, earLift[i] * s]}
            >
              <Blob
                color={P.tanDeep}
                position={[0.08 * s, -0.3, 0]}
                rotation={[0, 0, 0.15 * s]}
                scale={[0.17, 0.4, 0.3]}
              />
            </group>
          ))}
          <Face
            expression={expression}
            live={live}
            eye={{ x: 0.22, y: 0.06, z: 0.5, size: 0.085 }}
            mouth={{ y: -0.25, z: 0.64 }}
            brow={{ y: 0.2, color: P.tanDeep }}
            blush={{ x: 0.36, y: -0.12, z: 0.45 }}
          />
        </group>
      </group>
    </group>
  )
}

/* ─── CAT ────────────────────────────────────────────────────────────────── */

function useEarGeometry() {
  return useMemo(() => {
    const pts = [
      [0, 0],
      [0.2, 0],
      [0.195, 0.07],
      [0.16, 0.19],
      [0.1, 0.31],
      [0.045, 0.4],
      [0, 0.43],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 40)
  }, [])
}

export function Cat({
  expression = 'neutral',
  live,
  pointer,
  phase = 0,
  attention = 1,
  ...props
}: CharacterProps) {
  const { body, head, tail, base } = useLife(live, pointer, expression, phase, attention)
  const ear = useEarGeometry()
  const earOut = expression === 'worried' ? 0.55 : expression === 'curious' ? 0.12 : 0

  return (
    <group {...props}>
      <group ref={body}>
        <Blob color={P.slate} position={[0, 0.66, -0.05]} scale={[0.6, 0.68, 0.58]} />
        <Blob color={P.slate} position={[0, 1.05, 0.13]} scale={[0.44, 0.5, 0.4]} />
        <Blob color={P.cream} position={[0, 1.0, 0.36]} scale={[0.27, 0.38, 0.19]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Pill color={P.slate} r={0.11} len={0.55} position={[0.18 * s, 0.45, 0.33]} />
            <Blob color={P.cream} position={[0.18 * s, 0.08, 0.42]} scale={[0.14, 0.09, 0.17]} />
            <Blob color={P.slate} position={[0.44 * s, 0.34, -0.02]} scale={[0.24, 0.32, 0.4]} />
            <Blob color={P.slate} position={[0.47 * s, 0.07, 0.3]} scale={[0.13, 0.08, 0.2]} />
          </group>
        ))}
        {/* tail curling around */}
        <group ref={tail} position={[0, 0, -0.1]}>
          <Tube
            color={P.slateDeep}
            radius={0.085}
            points={[
              [0, 0.14, -0.48],
              [0.42, 0.1, -0.52],
              [0.74, 0.1, -0.12],
              [0.66, 0.1, 0.32],
              [0.42, 0.13, 0.54],
            ]}
          />
        </group>
        {/* collar + bell */}
        <mesh position={[0, 1.42, 0.06]} rotation={[Math.PI / 2 + 0.25, 0, 0]} material={mat(P.peachDeep, 'soft')} castShadow>
          <torusGeometry args={[0.31, 0.06, 20, 64]} />
        </mesh>
        <Blob color={P.sun} kind="soft" position={[0, 1.26, 0.38]} scale={0.085} />
      </group>

      <group position={[0, 1.84, 0.12]}>
        <group ref={head} rotation={base}>
          <Blob color={P.slate} scale={[0.64, 0.52, 0.54]} />
          {/* cheek fluff */}
          {[-1, 1].map((s) => (
            <Blob key={s} color={P.slate} position={[0.3 * s, -0.14, 0.16]} scale={[0.32, 0.25, 0.3]} />
          ))}
          {/* forehead stripes */}
          {[-0.09, 0, 0.09].map((x) => (
            <Blob
              key={x}
              color={P.slateDeep}
              position={[x, 0.36, 0.34]}
              rotation={[-0.75, 0, 0]}
              scale={[0.028, 0.1, 0.03]}
            />
          ))}
          {/* muzzle */}
          {[-1, 1].map((s) => (
            <Blob key={s} color={P.cream} position={[0.085 * s, -0.15, 0.46]} scale={[0.13, 0.1, 0.1]} />
          ))}
          <Blob color={P.cream} position={[0, -0.24, 0.42]} scale={[0.08, 0.06, 0.07]} />
          <Blob color={P.pink} kind="soft" position={[0, -0.075, 0.535]} scale={[0.065, 0.045, 0.04]} />
          {/* ears */}
          {[-1, 1].map((s) => (
            <group key={s} position={[0.34 * s, 0.33, 0]} rotation={[0, 0, (0.38 + earOut) * -s]}>
              <mesh geometry={ear} material={mat(P.slate)} scale={[1, 1, 0.55]} castShadow />
              <mesh
                geometry={ear}
                material={mat(P.peach, 'soft')}
                position={[0, 0.03, 0.07]}
                scale={[0.6, 0.72, 0.3]}
              />
            </group>
          ))}
          {/* whiskers */}
          {[-1, 1].map((s) =>
            [0, 1].map((i) => (
              <Pill
                key={`${s}${i}`}
                color={P.white}
                kind="soft"
                r={0.011}
                len={0.34}
                position={[0.33 * s, -0.12 - i * 0.06, 0.4]}
                rotation={[0, 0.45 * s, Math.PI / 2 + (i ? -0.12 : 0.1) * s]}
              />
            )),
          )}
          <Face
            expression={expression}
            live={live}
            eye={{ x: 0.24, y: 0.05, z: 0.47, size: 0.1, tall: 1.18 }}
            mouth={{ y: -0.19, z: 0.53, scale: 0.85 }}
            brow={{ y: 0.21, color: P.slateDeep }}
            blush={{ x: 0.37, y: -0.1, z: 0.42 }}
          />
        </group>
      </group>
    </group>
  )
}

/* ─── RABBIT ─────────────────────────────────────────────────────────────── */

export function Rabbit({
  expression = 'neutral',
  live,
  pointer,
  phase = 0,
  attention = 1,
  ...props
}: CharacterProps) {
  const { body, head, base } = useLife(live, pointer, expression, phase, attention)
  const droop = expression === 'worried' ? -0.95 : -0.08
  const bend = expression === 'curious' ? 0.55 : 0

  return (
    <group {...props}>
      <group ref={body}>
        <Blob color={P.bunny} position={[0, 0.6, -0.05]} scale={[0.66, 0.62, 0.64]} />
        <Blob color={P.bunny} position={[0, 0.96, 0.12]} scale={[0.45, 0.45, 0.42]} />
        <Blob color={P.white} position={[0, 0.9, 0.34]} scale={[0.26, 0.3, 0.17]} />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Blob color={P.white} position={[0.18 * s, 0.1, 0.44]} scale={[0.13, 0.1, 0.18]} />
            <Blob color={P.bunny} position={[0.42 * s, 0.08, 0.22]} scale={[0.16, 0.09, 0.36]} />
            <Blob color={P.bunny} position={[0.46 * s, 0.38, 0]} scale={[0.22, 0.3, 0.38]} />
          </group>
        ))}
        <Blob color={P.white} position={[0, 0.42, -0.68]} scale={0.18} />
      </group>
      <group position={[0, 1.58, 0.12]}>
        <group ref={head} rotation={base}>
          <Blob color={P.bunny} scale={[0.56, 0.5, 0.5]} />
          {[-1, 1].map((s) => (
            <Blob key={s} color={P.white} position={[0.12 * s, -0.17, 0.36]} scale={[0.15, 0.12, 0.13]} />
          ))}
          <Blob color={P.pink} kind="soft" position={[0, -0.08, 0.47]} scale={[0.055, 0.04, 0.035]} />
          {/* ears */}
          {[-1, 1].map((s, i) => (
            <group
              key={s}
              position={[0.17 * s, 0.38, -0.05]}
              rotation={[droop + (i === 1 ? bend : 0), 0, -0.14 * s]}
            >
              <group position={[0, 0.42, 0]}>
                <Pill color={P.bunny} r={0.13} len={0.6} scale={[1, 1, 0.55]} />
                <Pill color={P.pink} kind="soft" r={0.075} len={0.5} position={[0, 0, 0.045]} scale={[1, 1, 0.4]} />
              </group>
            </group>
          ))}
          <Face
            expression={expression}
            live={live}
            eye={{ x: 0.22, y: 0.05, z: 0.44, size: 0.08 }}
            mouth={{ y: -0.27, z: 0.46, scale: 0.8 }}
            brow={{ y: 0.18, color: '#C9B49A' }}
            blush={{ x: 0.33, y: -0.1, z: 0.38 }}
          />
        </group>
      </group>
    </group>
  )
}

export const characters = { dog: Dog, cat: Cat, rabbit: Rabbit }
