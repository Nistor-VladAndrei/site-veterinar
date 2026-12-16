import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { Arc, Blob, Pill, P } from './kit'

export type Expression = 'neutral' | 'happy' | 'curious' | 'worried' | 'excited'

export interface FaceSpec {
  eye: { x: number; y: number; z: number; size: number; tall?: number }
  mouth: { y: number; z: number; scale?: number; tilt?: number }
  brow: { y: number; color: string }
  blush: { x: number; y: number; z: number }
}

interface FaceProps extends FaceSpec {
  expression: Expression
  live?: boolean
}

function Eye({
  size,
  tall = 1.12,
  closed,
  scale = 1,
}: {
  size: number
  tall?: number
  closed: boolean
  scale?: number
}) {
  if (closed) {
    return (
      <Arc
        radius={size * 0.82}
        tube={size * 0.24}
        color={P.ink}
        position={[0, -size * 0.15, size * 0.2]}
      />
    )
  }
  const s = size * scale
  return (
    <group>
      <Blob color={P.ink} kind="gloss" scale={[s, s * tall, s * 0.6]} />
      <Blob
        color="#ffffff"
        kind="glow"
        position={[s * 0.34, s * 0.42, s * 0.48]}
        scale={s * 0.3}
        castShadow={false}
      />
      <Blob
        color="#ffffff"
        kind="glow"
        position={[-s * 0.28, -s * 0.36, s * 0.5]}
        scale={s * 0.13}
        castShadow={false}
      />
    </group>
  )
}

export function Face({ expression, live, eye, mouth, brow, blush }: FaceProps) {
  const eyes = useRef<Group>(null)
  const nextBlink = useRef(2 + Math.random() * 2)

  useFrame((state) => {
    if (!live || !eyes.current) return
    const t = state.clock.elapsedTime
    if (t > nextBlink.current) {
      const p = (t - nextBlink.current) / 0.16
      eyes.current.scale.y = p < 1 ? 0.12 + Math.abs(p - 0.5) * 1.76 : 1
      if (p >= 1) {
        // Sometimes a double blink — it reads as alive.
        nextBlink.current = t + (Math.random() < 0.2 ? 0.25 : 2.4 + Math.random() * 3)
      }
    }
  })

  const closed = expression === 'happy' || expression === 'excited'
  const eyeScale = expression === 'curious' ? 1.1 : expression === 'worried' ? 0.92 : 1
  const turn = Math.atan2(eye.x, eye.z) * 0.85
  const blushTurn = Math.atan2(blush.x, blush.z) * 0.9
  const ms = mouth.scale ?? 1
  const blushScale = closed ? 1.25 : 1

  return (
    <group>
      {/* eyes */}
      <group ref={eyes} position={[0, eye.y, 0]}>
        {[-1, 1].map((side) => (
          <group key={side} position={[eye.x * side, 0, eye.z]} rotation={[0, turn * side, 0]}>
            <Eye size={eye.size} tall={eye.tall} closed={closed} scale={eyeScale} />
          </group>
        ))}
      </group>

      {/* brows — only when the feeling needs them */}
      {(expression === 'worried' || expression === 'curious') &&
        [-1, 1].map((side) => {
          const raised = expression === 'curious' && side === -1
          const slant = expression === 'worried' ? 0.42 * -side : 0.16 * -side + (raised ? -0.1 : 0)
          return (
            <Pill
              key={side}
              color={brow.color}
              r={eye.size * 0.22}
              len={eye.size * 0.9}
              position={[
                eye.x * side * 1.02,
                brow.y + (raised ? eye.size * 0.75 : eye.size * 0.5),
                eye.z - eye.size * 0.1,
              ]}
              rotation={[0, turn * side, Math.PI / 2 + slant]}
            />
          )
        })}

      {/* blush */}
      {[-1, 1].map((side) => (
        <Blob
          key={side}
          color="#F39C86"
          kind="soft"
          position={[blush.x * side, blush.y, blush.z]}
          rotation={[0, blushTurn * side, 0]}
          scale={[0.1 * blushScale, 0.055 * blushScale, 0.03]}
          castShadow={false}
        />
      ))}

      {/* mouth */}
      <group position={[0, mouth.y, mouth.z]} rotation={[mouth.tilt ?? -0.25, 0, 0]} scale={ms}>
        {(expression === 'neutral' || expression === 'happy') &&
          [-1, 1].map((side) => {
            const r = expression === 'happy' ? 0.062 : 0.05
            return (
              <Arc
                key={side}
                radius={r}
                tube={0.016}
                color={P.ink}
                position={[r * side, 0, 0]}
                rotation={[0, 0, Math.PI]}
              />
            )
          })}
        {expression === 'excited' && (
          <group>
            <Blob color="#5A2C29" kind="soft" scale={[0.12, 0.1, 0.05]} position={[0, -0.04, 0]} />
            <Blob color="#EE8F86" kind="soft" scale={[0.075, 0.055, 0.045]} position={[0, -0.085, 0.025]} />
          </group>
        )}
        {expression === 'curious' && (
          <mesh position={[0, -0.03, 0]}>
            <torusGeometry args={[0.032, 0.015, 12, 32]} />
            <meshPhysicalMaterial color={P.ink} roughness={0.2} clearcoat={1} />
          </mesh>
        )}
        {expression === 'worried' && (
          <Arc radius={0.05} tube={0.015} color={P.ink} position={[0, -0.06, 0]} />
        )}
      </group>
    </group>
  )
}
