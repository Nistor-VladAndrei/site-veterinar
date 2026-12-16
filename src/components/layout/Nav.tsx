import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { clinic, navLinks } from '../../content/site'
import { useScrolled, useScrollLock, useScrollSpy } from '../../lib/hooks'
import { Wordmark } from '../ui/Wordmark'
import { Render } from '../ui/Render'
import { ease } from '../ui/Reveal'
import { url } from '../../lib/url'

/** Secțiunile de pe prima pagină urmărite de scroll-spy. */
const isSection = (href: string) => href.includes('#')
const sectionId = (href: string) => href.split('#')[1]
const ids = navLinks.filter((l) => isSection(l.href)).map((l) => sectionId(l.href))

const home = url('/')
const path = typeof window === 'undefined' ? home : window.location.pathname
const isHome = path === home || path === `${home}index.html`

/** Pe prima pagină: secțiunea vizibilă. Pe celelalte: pagina curentă. */
function isLinkActive(href: string, spy: string) {
  if (isSection(href)) return isHome && spy === sectionId(href)
  return path.startsWith(href)
}

export function Nav() {
  const scrolled = useScrolled()
  const active = useScrollSpy(ids)
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)
  useScrollLock(open)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[padding,background-color,box-shadow] duration-500 ${
          scrolled && !open
            ? 'bg-cream/95 py-2.5 shadow-[0_1px_0_rgb(37_41_35/0.08)] md:bg-cream/85 md:backdrop-blur-md'
            : 'py-4 md:py-6'
        }`}
      >
        <nav aria-label="Navigație principală" className="wrap flex items-center justify-between gap-6">
          <a href={isHome ? '#acasa' : home} className="relative z-[60] rounded-lg" aria-label="Afrem — pagina principală" onClick={() => setOpen(false)}>
            <Wordmark tone={open ? 'cream' : 'forest'} className="transition-colors duration-500" />
          </a>

          <ul className="hidden items-center gap-0.5 xl:flex">
            {navLinks.map((l) => {
              const isActive = isLinkActive(l.href, active)
              return (
                <li key={l.href}>
                  <a
                    href={l.href}
                    aria-current={isActive ? (isSection(l.href) ? 'location' : 'page') : undefined}
                    className={`relative rounded-full px-3.5 py-2 text-[0.95rem] font-medium transition-colors ${
                      isActive ? 'text-forest' : 'text-ink-soft hover:text-forest'
                    }`}
                  >
                    {l.label}
                    {isActive && (
                      <motion.span
                        layoutId="nav-dot"
                        className="absolute -bottom-0.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-peach-deep"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>

          <div className="relative z-[60] flex items-center gap-2">
            <a href={clinic.phone.href} className="hidden text-[0.95rem] font-semibold text-forest link-draw 2xl:inline">
              {clinic.phone.display}
            </a>
            <a href={url('/#programare')} className="btn btn-primary ml-3 hidden min-h-0 px-5 py-3 text-[0.95rem] xl:inline-flex">
              Programează-te
            </a>
            {/* Mobile: quick call + menu */}
            <a
              href={clinic.phone.href}
              className={`btn min-h-0 px-4 py-2.5 text-sm xl:hidden ${open ? 'hidden' : 'btn-ghost bg-cream/70'}`}
              aria-label={`Sună la ${clinic.phone.display}`}
            >
              Sună
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className={`btn min-h-0 gap-2 px-4 py-2.5 text-sm xl:hidden ${
                open ? 'bg-cream text-forest' : 'bg-forest text-cream'
              }`}
            >
              <span className="relative flex h-3 w-3 items-center justify-center" aria-hidden="true">
                <motion.span
                  className="absolute h-1.5 w-1.5 rounded-full bg-current"
                  animate={open ? { x: 0, scale: 1.6 } : { x: -3, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                />
                <motion.span
                  className="absolute h-1.5 w-1.5 rounded-full bg-current"
                  animate={open ? { x: 0, scale: 0 } : { x: 3, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                />
              </span>
              {open ? 'Închide' : 'Meniu'}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && <MobileMenu active={active} onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  )
}

function MobileMenu({ active, onClose }: { active: string; onClose: () => void }) {
  const first = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    first.current?.focus({ preventScroll: true })
  }, [])

  return (
    <motion.div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Meniu"
      className="on-dark fixed inset-0 z-40 flex flex-col overflow-y-auto bg-forest text-cream xl:hidden"
      initial={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
      animate={{ clipPath: 'circle(150% at calc(100% - 3rem) 2.5rem)' }}
      exit={{ clipPath: 'circle(0% at calc(100% - 3rem) 2.5rem)' }}
      transition={{ duration: 0.7, ease }}
    >
      <div className="wrap flex flex-1 flex-col pt-28 pb-10">
        <ul className="flex flex-col gap-1">
          {navLinks.map((l, i) => (
            <motion.li
              key={l.href}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10, transition: { duration: 0.15 } }}
              transition={{ delay: 0.15 + i * 0.06, duration: 0.6, ease }}
            >
              <a
                ref={i === 0 ? first : undefined}
                href={l.href}
                onClick={onClose}
                className="group flex items-baseline gap-4 py-1.5 font-display text-[clamp(2rem,7.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]"
              >
                <span className="t-accent w-8 text-base font-normal text-sage">0{i + 1}</span>
                <span className={isLinkActive(l.href, active) ? 'text-sun' : ''}>{l.label}</span>
              </a>
            </motion.li>
          ))}
        </ul>

        <motion.div
          className="mt-10 flex flex-col gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ delay: 0.5, duration: 0.6, ease }}
        >
          <a href={url('/#programare')} onClick={onClose} className="btn btn-sun w-full">
            Programează-te
          </a>
          <a href={clinic.phone.href} className="btn w-full text-cream shadow-[inset_0_0_0_1.5px_rgb(248_245_239/0.35)]">
            Sună la {clinic.phone.display}
          </a>
          <p className="t-small mt-4 text-cream/70">{clinic.address.full}</p>
        </motion.div>

        <motion.div
          className="pointer-events-none mt-auto flex justify-end pt-6"
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 60, opacity: 0 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 160, damping: 18 }}
        >
          <Render name="cat-happy" className="-mb-10 h-44 w-44" alt="" />
        </motion.div>
      </div>
    </motion.div>
  )
}
