import { useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Species } from '../../lib/appointment'
import { url } from '../../lib/url'

export type Mood = 'neutral' | 'happy' | 'curious' | 'worried' | 'excited'
const moods: Mood[] = ['neutral', 'happy', 'curious', 'worried', 'excited']
const file: Record<Species, string> = { dog: 'dog', cat: 'cat', other: 'rabbit' }

/**
 * The form's little guide. It becomes whichever animal you pick and its
 * face follows the conversation (pre-rendered from the same 3D models).
 */
export function Companion({
  species = 'dog',
  mood,
  message,
  messageKey,
}: {
  species?: Species
  mood: Mood
  message: string
  messageKey: string
}) {
  const key = file[species]
  const src = url(`/renders/${key}-${mood}.webp`)

  // Warm the cache so expression swaps are instant.
  useEffect(() => {
    moods.forEach((m) => {
      const img = new Image()
      img.src = url(`/renders/${key}-${m}.webp`)
    })
  }, [key])

  return (
    <div className="flex items-end gap-3 md:flex-col-reverse md:items-start md:gap-4">
      <motion.div
        key={`${key}-${mood}`}
        className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28 md:h-52 md:w-52"
        initial={{ y: 0 }}
        animate={{ y: mood === 'excited' ? [0, -22, 0, -10, 0] : mood === 'happy' ? [0, -12, 0] : [0, -4, 0] }}
        transition={{ duration: mood === 'excited' ? 0.9 : 0.5, ease: 'easeOut' }}
      >
        <div aria-hidden="true" className="animate-blob absolute inset-[12%_6%_2%] bg-mint" />
        <AnimatePresence initial={false}>
          <motion.img
            key={src}
            src={src}
            alt=""
            width={440}
            height={440}
            className="absolute inset-0 h-full w-full"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ type: 'spring', stiffness: 360, damping: 20 }}
          />
        </AnimatePresence>
      </motion.div>

      <div className="relative mb-6 min-w-0 flex-1 md:mb-0 md:w-full">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={messageKey}
            className="relative rounded-[1.4rem] border-2 border-ink/10 bg-paper px-4 py-3 text-[0.98rem] leading-snug font-medium text-forest-ink md:px-5 md:py-4 md:text-[1.05rem]"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {message}
            {/* tail — left on mobile, bottom on desktop */}
            <span
              aria-hidden="true"
              className="absolute bottom-4 -left-[9px] h-4 w-4 rotate-45 border-b-2 border-l-2 border-ink/10 bg-paper md:top-auto md:-bottom-[9px] md:left-10 md:rotate-[-45deg]"
            />
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  )
}
