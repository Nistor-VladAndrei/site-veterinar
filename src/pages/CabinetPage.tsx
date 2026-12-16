import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { cabinetPage, clinic, gallery, reviews, type GalleryItem, type Review } from '../content/site'
import { Drift, Eyebrow, Reveal, SplitHeading, ease } from '../components/ui/Reveal'
import { Render } from '../components/ui/Render'
import { Soon } from '../components/ui/Soon'
import { blobShapes, toneSoft } from '../components/ui/tones'
import { HeartDoodle, Spark } from '../components/art/Doodles'
import { FinalCta } from '../components/sections/FinalCta'
import { useScrollLock, useParallax } from '../lib/hooks'

export function CabinetPage() {
  return (
    <>
      <CabinetHero />
      <Gallery />
      <Reviews />
      <FinalCta />
    </>
  )
}

/* ─── Hero ─────────────────────────────────────────────────────────────── */

function CabinetHero() {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  return (
    <section ref={ref} aria-labelledby="cabinet-title" className="relative overflow-hidden pt-32 pb-14 md:pt-40 md:pb-20">
      <div className="wrap relative grid items-end gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Eyebrow className="text-forest">{cabinetPage.eyebrow}</Eyebrow>
          <SplitHeading
            as="h1"
            id="cabinet-title"
            immediate
            delay={0.1}
            text={cabinetPage.title}
            accent={['bineveniți.']}
            className="t-display mt-6 max-w-[14ch] text-forest-ink"
          />
        </div>
        <Reveal delay={0.5} className="lg:col-span-4 lg:pb-4">
          <p className="t-lead text-ink-soft">{cabinetPage.text}</p>
          <p className="mt-6 font-semibold text-forest-ink">{clinic.address.full}</p>
          <a href={clinic.directionsUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-forest link-draw">
            Indicații de orientare<span className="sr-only"> (filă nouă)</span>
          </a>
        </Reveal>
      </div>
      <Drift progress={scrollYProgress} y={[0, 140]} rotate={[0, 40]} className="pointer-events-none absolute top-28 right-[4%] hidden w-24 md:block lg:top-24 lg:w-28">
        <Render name="paw" eager className="w-full rotate-12" />
      </Drift>
    </section>
  )
}

/* ─── Gallery ──────────────────────────────────────────────────────────── */

/** Bento: o imagine mare, apoi un ritm de dale mai mici. */
const spans = [
  'col-span-2 row-span-2 md:col-span-7',
  'md:col-span-5',
  'md:col-span-5',
  'md:col-span-4',
  'md:col-span-4',
  'col-span-2 md:col-span-4',
]

function Gallery() {
  const photos = gallery.filter((g): g is GalleryItem & { src: string } => !!g.src)
  const [index, setIndex] = useState<number | null>(null)
  const hasPlaceholders = photos.length < gallery.length

  return (
    <section aria-labelledby="galerie-title" className="pb-24 md:pb-36">
      <h2 id="galerie-title" className="sr-only">
        Galerie foto
      </h2>
      <div className="wrap">
        {hasPlaceholders && (
          <Reveal className="mb-6 flex flex-wrap items-center gap-3 text-ink-soft">
            <Soon>fotografii în curând</Soon>
            <span className="t-small">Pregătim imagini reale din cabinet. Până atunci, prietenii noștri țin locul.</span>
          </Reveal>
        )}
        <ul className="grid auto-rows-[10.5rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] md:grid-cols-12 md:gap-4 lg:auto-rows-[17rem]">
          {gallery.map((item, i) => (
            <Tile
              key={item.caption}
              item={item}
              index={i}
              className={spans[i % spans.length]}
              onOpen={item.src ? () => setIndex(photos.findIndex((p) => p.src === item.src)) : undefined}
            />
          ))}
        </ul>
      </div>
      <AnimatePresence>
        {index !== null && photos[index] && (
          <Lightbox photos={photos} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />
        )}
      </AnimatePresence>
    </section>
  )
}

function Tile({ item, index, className, onOpen }: { item: GalleryItem; index: number; className: string; onOpen?: () => void }) {
  const ref = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const fx = useParallax()
  const reduce = useReducedMotion()
  const y = useTransform(scrollYProgress, [0, 1], [14, -14])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.12, 1])

  const caption = (
    <span className="absolute bottom-3 left-3 rounded-full bg-paper/95 px-3.5 py-1.5 text-[0.85rem] font-semibold text-forest-ink md:bottom-4 md:left-4">
      {item.caption}
    </span>
  )

  return (
    <motion.li
      ref={ref}
      initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(50px) scale(0.97)' }}
      whileInView={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, delay: (index % 3) * 0.08, ease }}
      className={`relative overflow-hidden rounded-[1.6rem] md:rounded-[2rem] ${toneSoft[item.tone]} ${className}`}
    >
      {item.src && onOpen ? (
        <button type="button" onClick={onOpen} className="group block h-full w-full" aria-label={`Mărește fotografia: ${item.alt}`}>
          <motion.img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            style={!fx ? undefined : { scale: imgScale }}
            className="h-full w-full object-cover transition-[filter] duration-500 group-hover:brightness-105"
          />
          {caption}
        </button>
      ) : (
        <figure className="h-full w-full" aria-label={`${item.caption} — fotografie în curând`}>
          <div
            aria-hidden="true"
            className="absolute inset-[16%] bg-paper/55"
            style={{ borderRadius: blobShapes[index % blobShapes.length] }}
          />
          <motion.div style={!fx ? undefined : { y }} className="absolute inset-x-0 top-0 bottom-[12%] grid place-items-center">
            <Render name={item.placeholder} className="h-[66%] w-auto max-w-[62%] object-contain transition-transform duration-700 ease-[var(--ease-spring)] hover:-rotate-6 hover:scale-105" />
          </motion.div>
          <figcaption>{caption}</figcaption>
        </figure>
      )}
    </motion.li>
  )
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: (GalleryItem & { src: string })[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
}) {
  useScrollLock(true)
  const closeRef = useRef<HTMLButtonElement>(null)
  const returnTo = useRef<Element | null>(null)
  const n = photos.length
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex])

  useEffect(() => {
    returnTo.current = document.activeElement
    closeRef.current?.focus()
    return () => (returnTo.current as HTMLElement | null)?.focus?.()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Tab') {
        const f = document.querySelectorAll<HTMLElement>('#lightbox button')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose])

  const p = photos[index]
  return (
    <motion.div
      id="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Fotografie ${index + 1} din ${n}: ${p.caption}`}
      className="fixed inset-0 z-[70] flex flex-col bg-forest-ink/92 p-4 text-cream backdrop-blur-sm md:p-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between gap-4">
        <p className="font-semibold">
          {p.caption} <span className="ml-2 tabular-nums text-cream/60">{index + 1} / {n}</span>
        </p>
        <button ref={closeRef} type="button" onClick={onClose} className="btn min-h-0 bg-cream px-5 py-2.5 text-sm text-forest">
          Închide
        </button>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center py-6" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.img
            key={p.src}
            src={p.src}
            alt={p.alt}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.4, ease }}
            className="max-h-full max-w-full rounded-[1.5rem] object-contain"
          />
        </AnimatePresence>
      </div>
      {n > 1 && (
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => go(-1)} className="btn min-h-0 px-5 py-2.5 text-sm text-cream shadow-[inset_0_0_0_1.5px_rgb(248_245_239/0.35)]">
            Anterioara
          </button>
          <button type="button" onClick={() => go(1)} className="btn min-h-0 px-5 py-2.5 text-sm text-cream shadow-[inset_0_0_0_1.5px_rgb(248_245_239/0.35)]">
            Următoarea
          </button>
        </div>
      )}
    </motion.div>
  )
}

/* ─── Reviews ──────────────────────────────────────────────────────────── */

function Reviews() {
  const has = reviews.items.length > 0
  return (
    <section aria-labelledby="recenzii-title" className="px-3 pb-16 sm:px-5 md:pb-24">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-mint py-20 md:rounded-[3.5rem] md:py-28">
        <div className="wrap grid gap-14 lg:grid-cols-12 lg:gap-10">
          <div className={`lg:col-span-5 ${has ? 'lg:sticky lg:top-28 lg:self-start' : ''}`}>
            <Eyebrow className="text-forest">{reviews.eyebrow}</Eyebrow>
            <SplitHeading
              id="recenzii-title"
              text={reviews.title}
              accent={['pragul.']}
              className="t-h2 mt-5 max-w-[13ch] text-forest-ink"
            />
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-md text-ink-soft">{reviews.text}</p>
              <ReviewLinks />
            </Reveal>
          </div>
          <div className="lg:col-span-7">{has ? <ReviewList items={reviews.items} /> : <ReviewsEmpty />}</div>
        </div>
      </div>
    </section>
  )
}

function ReviewLinks() {
  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      {clinic.googleReviewUrl && (
        <a href={clinic.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          Lasă o recenzie pe Google<span className="sr-only"> (filă nouă)</span>
        </a>
      )}
      {reviews.items.length > 0 && (
        <a href={clinic.googleProfileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
          Toate recenziile pe Google<span className="sr-only"> (filă nouă)</span>
        </a>
      )}
      <a
        href={clinic.facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn ${clinic.googleReviewUrl || reviews.items.length > 0 ? 'btn-ghost' : 'btn-primary'}`}
      >
        Spune-ne pe Facebook cum a fost<span className="sr-only"> (filă nouă)</span>
      </a>
    </div>
  )
}

function ReviewsEmpty() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const tilts = ['-rotate-2', 'rotate-1', '-rotate-1']
  return (
    <div ref={ref} className="relative">
      <Reveal>
        <div className="rounded-[2rem] bg-paper p-7 md:p-9">
          <Soon>recenzii în curând</Soon>
          <p className="t-h4 mt-5 max-w-[28rem] pr-16 text-forest-ink sm:pr-0">
            Încă nu am adăugat recenzii aici. Ați fost la noi cu un prieten blănos? Ne-ar bucura să aflăm cum a fost.
          </p>
        </div>
      </Reveal>
      <div aria-hidden="true" className="mt-4 grid gap-4 sm:grid-cols-3">
        {tilts.map((t, i) => (
          <Drift key={i} progress={scrollYProgress} y={[30 + i * 24, -10 - i * 8]} className={i > 0 ? 'hidden sm:block' : ''}>
            <div className={`rounded-[1.6rem] border-2 border-dashed border-forest/20 p-5 ${t}`}>
              <div className="flex gap-1">
                {Array.from({ length: 5 }, (_, k) => (
                  <span key={k} className="h-3 w-3 rounded-full bg-forest/12" />
                ))}
              </div>
              <span className="mt-4 block h-2.5 w-[90%] rounded-full bg-forest/10" />
              <span className="mt-2 block h-2.5 w-[70%] rounded-full bg-forest/10" />
              <span className="mt-2 block h-2.5 w-[80%] rounded-full bg-forest/10" />
              <span className="mt-5 block h-2.5 w-[40%] rounded-full bg-forest/15" />
            </div>
          </Drift>
        ))}
      </div>
      <Drift progress={scrollYProgress} y={[80, -30]} rotate={[10, -4]} className="pointer-events-none absolute -top-14 -right-3 w-24 sm:-top-24 sm:-right-2 sm:w-32 md:-top-28 md:w-40">
        <Render name="cat-curious" alt="" className="w-full" />
      </Drift>
      <div aria-hidden="true">
        <HeartDoodle className="absolute -bottom-6 left-[8%] h-9 w-9 -rotate-12" color="var(--color-peach-deep)" />
        <Spark className="absolute -top-6 left-[40%] h-5 w-5" color="var(--color-forest)" />
      </div>
    </div>
  )
}

function ReviewList({ items }: { items: Review[] }) {
  const reduce = useReducedMotion()
  return (
    <>
    <ul className="columns-1 gap-4 md:columns-2">
      {items.map((r, i) => (
        <motion.li
          key={`${r.author}-${i}`}
          initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(30px)' }}
          whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
          viewport={{ once: true, margin: '0px 0px -10% 0px' }}
          transition={{ duration: 0.8, delay: (i % 2) * 0.1, ease }}
          className="mb-4 break-inside-avoid"
        >
          <figure className="rounded-[1.6rem] bg-paper p-6 md:p-7">
            {r.rating ? <Rating value={r.rating} /> : null}
            <blockquote className="mt-4 text-[1.05rem] text-ink">„{r.text}”</blockquote>
            <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <span className="font-semibold text-forest-ink">
                {r.author}
                {r.pet && <span className="t-accent ml-2 font-normal text-peach-deep">& {r.pet}</span>}
              </span>
              <span className="t-small text-ink-soft">
                {r.source}
                {r.date && ` · ${r.date}`}
              </span>
            </figcaption>
          </figure>
        </motion.li>
      ))}
    </ul>
    <p className="t-small mt-2 text-ink-soft">Fragmente din recenziile publice de pe Google, citate întocmai.</p>
    </>
  )
}

function Rating({ value }: { value: number }) {
  const v = Math.max(0, Math.min(5, Math.round(value)))
  return (
    <p className="-ml-1.5 flex items-center">
      <span className="sr-only">Notă: {v} din 5</span>
      {Array.from({ length: 5 }, (_, k) => (
        <Render key={k} name="paw" className={`-my-1 h-9 w-9 ${k < v ? '' : 'opacity-20 grayscale'}`} />
      ))}
    </p>
  )
}
