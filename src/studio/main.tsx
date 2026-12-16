/**
 * DEV-ONLY render studio. Opens one asset from `renders` (scenes.tsx) at
 * 2× resolution on a transparent background so `scripts/render-assets.mjs`
 * can capture it as a PNG and convert it to WebP. Not part of the site build.
 *
 *   /studio.html            → contact sheet of every asset
 *   /studio.html?r=dog-happy → a single asset, ready for capture
 */
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { renders, type CameraSpec } from '../three/scenes'
import { StudioLights, toneMappingGl } from '../three/kit'
import '../styles/index.css'
import { Wordmark } from '../components/ui/Wordmark'

declare global {
  interface Window {
    __ready?: boolean
    __renders?: string[]
  }
}

function Aim({ camera }: { camera: CameraSpec }) {
  const cam = useThree((s) => s.camera)
  useEffect(() => {
    cam.position.set(...camera.position)
    cam.lookAt(...camera.target)
    cam.updateProjectionMatrix()
  }, [cam, camera])
  return null
}

function ReadyAfter({ frames }: { frames: number }) {
  const n = useRef(0)
  useFrame(() => {
    n.current++
    if (n.current === frames) window.__ready = true
  })
  return null
}

const SCALE = 2

function Single({ name, scale = SCALE }: { name: string; scale?: number }) {
  const spec = renders[name]
  if (!spec) return <p>Unknown render: {name}</p>
  return (
    <div style={{ width: spec.w * scale, height: spec.h * scale }}>
      <Canvas
        dpr={1}
        shadows="percentage"
        gl={{ preserveDrawingBuffer: true, alpha: true, antialias: true }}
        camera={{ fov: spec.camera.fov, position: spec.camera.position, near: 0.1, far: 60 }}
        onCreated={({ gl }) => toneMappingGl(gl)}
      >
        <Aim camera={spec.camera} />
        <StudioLights shadowSize={2048} />
        {spec.node}
        <ReadyAfter frames={20} />
      </Canvas>
    </div>
  )
}

const params = new URLSearchParams(location.search)
const r = params.get('r')
window.__renders = Object.keys(renders)

/** 1200×630 social card, captured by scripts/render-assets.mjs (og). */
function OgCard() {
  useEffect(() => {
    document.fonts.ready.then(() => setTimeout(() => (window.__ready = true), 300))
  }, [])
  return (
    <div id="og" className="relative flex h-[630px] w-[1200px] overflow-hidden bg-cream">
      <div className="flex w-[640px] flex-col justify-between py-16 pl-16">
        <Wordmark />
        <h1 className="t-display !text-[76px] text-forest-ink">
          Grijă cu <span className="t-accent text-forest">suflet,</span> pentru cei care nu pot vorbi.
        </h1>
        <p className="font-display text-2xl font-semibold text-forest">Craiova · 0771 762 389</p>
      </div>
      <div className="relative flex-1">
        <div className="animate-none blob absolute inset-[10%_6%_8%_4%] bg-sage" />
        <img src="/renders/hero-poster.webp" className="absolute -top-4 left-0 h-[660px] w-auto" />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  params.has('og') ? (
    <OgCard />
  ) : r ? (
    <Single name={r} />
  ) : (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, padding: 12, background: '#F8F5EF' }}>
      {Object.keys(renders).map((k) => (
        <figure key={k} style={{ margin: 0, font: '12px sans-serif' }}>
          <a href={`?r=${k}`}>{k}</a>
          <div style={{ background: '#E9E4DA' }}>
            <Single name={k} scale={0.35} />
          </div>
        </figure>
      ))}
    </div>
  ),
)
