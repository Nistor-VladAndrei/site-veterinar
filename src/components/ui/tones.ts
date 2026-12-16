import type { Tone } from '../../content/site'

/** Literal class names so Tailwind can see them. */
export const toneBg: Record<Tone, string> = {
  mint: 'bg-mint',
  peach: 'bg-peach',
  sun: 'bg-sun',
  sage: 'bg-sage',
  cream: 'bg-cream-deep',
  forest: 'bg-forest',
}
export const toneSoft: Record<Tone, string> = {
  mint: 'bg-mint/60',
  peach: 'bg-peach/45',
  sun: 'bg-sun/45',
  sage: 'bg-sage/50',
  cream: 'bg-cream-deep',
  forest: 'bg-forest/10',
}

/** Different organic silhouettes so no two visuals feel stamped out. */
export const blobShapes = [
  '62% 38% 46% 54% / 56% 44% 56% 44%',
  '42% 58% 63% 37% / 41% 44% 56% 59%',
  '55% 45% 38% 62% / 47% 60% 40% 53%',
  '38% 62% 56% 44% / 58% 36% 64% 42%',
  '50% 50% 64% 36% / 40% 52% 48% 60%',
  '64% 36% 48% 52% / 44% 58% 42% 56%',
]
