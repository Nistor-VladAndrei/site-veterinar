import { url } from '../../lib/url'
/**
 * Pre-rendered 3D assets (see scripts/render-assets.mjs). Intrinsic sizes are
 * declared so the browser reserves space — no layout shift.
 */
const sizes: Record<string, [number, number]> = {
  'hero-poster': [1000, 1100],
  duo: [1200, 900],
  about: [900, 1080],
  paw: [480, 480],
  bone: [480, 480],
  capsule: [480, 480],
  heart: [560, 560],
  bubble: [560, 560],
  ball: [560, 560],
  sprout: [560, 560],
  stethoscope: [720, 720],
  syringe: [720, 720],
  tooth: [720, 720],
  siren: [720, 720],
  bandage: [720, 720],
  calendar: [720, 720],
}

export function renderSize(name: string): [number, number] {
  if (sizes[name]) return sizes[name]
  if (name.endsWith('-full')) return [520, 600]
  return [440, 440]
}

export function Render({
  name,
  alt = '',
  className = '',
  eager,
  sizes: sizesAttr,
}: {
  name: string
  alt?: string
  className?: string
  eager?: boolean
  sizes?: string
}) {
  const [w, h] = renderSize(name)
  return (
    <img
      src={url(`/renders/${name}.webp`)}
      width={w}
      height={h}
      alt={alt}
      sizes={sizesAttr}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={className}
    />
  )
}
