import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

export function useMediaQuery(query: string, fallback = false) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query)
      m.addEventListener('change', cb)
      return () => m.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => fallback,
  )
}

export const useReducedMotionPref = () => useMediaQuery('(prefers-reduced-motion: reduce)')

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Live WebGL only where it pays off: a large screen, a precise pointer, no
 * reduced-motion preference, no data saver and a capable device. Everyone
 * else gets the pre-rendered still of the very same scene.
 */
export function useCan3D() {
  const big = useMediaQuery('(min-width: 1024px) and (pointer: fine)')
  const reduced = useReducedMotionPref()
  const [ok, setOk] = useState(false)
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number }
    const capable =
      !nav.connection?.saveData &&
      (nav.hardwareConcurrency ?? 4) >= 4 &&
      (nav.deviceMemory ?? 8) >= 4 &&
      hasWebGL()
    setOk(capable)
  }, [])
  return big && !reduced && ok
}

export function useScrolled(threshold = 24) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return scrolled
}

/** Pointer position over the whole window, normalised to −1…1 (y up). */
export function useWindowPointer() {
  const ref = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const on = (e: PointerEvent) => {
      ref.current.x = (e.clientX / window.innerWidth) * 2 - 1
      ref.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', on, { passive: true })
    return () => window.removeEventListener('pointermove', on)
  }, [])
  return ref
}

/** Which of the given section ids is currently in the reading zone. */
export function useScrollSpy(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[]
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])
  return active
}

/** Locks page scroll (used by the mobile menu and dialogs). */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    const { overflow, paddingRight } = document.body.style
    const gap = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (gap > 0) document.body.style.paddingRight = `${gap}px`
    return () => {
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
    }
  }, [locked])
}

/**
 * Scroll-linked effects (parallax, drift) run in JavaScript. On touch devices
 * — iOS especially — scrolling happens off the main thread, so these lag
 * behind the finger and look jittery. Enable them only with a fine pointer
 * and when the visitor has not asked for reduced motion. Entrance animations
 * (Reveal, SplitHeading) are time-based, GPU-composited and stay on everywhere.
 */
export function useParallax() {
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)')
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  return fine && !reduce
}
