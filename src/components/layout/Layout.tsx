import { useEffect, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { Nav } from './Nav'
import { ScrollProgress } from './ScrollProgress'
import { Footer } from './Footer'
import { PrivacyDialog } from './PrivacyDialog'

/** Cadrul comun al tuturor paginilor: navigație, subsol, dialogul de confidențialitate. */
export function Layout({ children }: { children: ReactNode }) {
  // Venind de pe altă pagină (ex. /medic/ → /#programare), browserul caută
  // ancora înainte ca React să randeze secțiunea. Derulăm noi după montare.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return
    const raf = requestAnimationFrame(() =>
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })),
    )
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#continut"
        className="sr-only z-[100] rounded-full bg-forest px-5 py-3 text-cream focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Sari la conținut
      </a>
      <ScrollProgress />
      <Nav />
      <main id="continut">{children}</main>
      <Footer />
      <PrivacyDialog />
    </MotionConfig>
  )
}
