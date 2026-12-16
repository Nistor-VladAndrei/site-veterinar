import { motion } from 'motion/react'
import { Render } from '../ui/Render'

/** Illustrated (not to scale) neighbourhood map with a paw-shaped pin. */
export function MapArt() {
  return (
    <div className="absolute inset-0 bg-mint" aria-hidden="true">
      <svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <path d="M430-10c70 10 150 40 220 30v170c-60 30-130 10-180-20-60-35-90-110-40-180Z" fill="#B8CBB2" />
        <circle cx="520" cy="70" r="22" fill="#a7bf9f" />
        <circle cx="575" cy="110" r="16" fill="#a7bf9f" />
        <circle cx="480" cy="120" r="12" fill="#a7bf9f" />
        {[
          [40, 20, 150, 70],
          [220, 10, 110, 80],
          [40, 130, 120, 70],
          [180, 125, 90, 60],
          [380, 250, 120, 90],
          [520, 230, 110, 70],
          [40, 300, 150, 80],
          [220, 290, 90, 90],
          [520, 320, 110, 70],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="18" fill="#EEF4EC" />
        ))}
        <g fill="none" stroke="#FFFDF8" strokeLinecap="round">
          <path id="main-road" d="M-20 262C120 250 240 224 340 214s220-10 320-40" strokeWidth="30" />
          <path d="M318-20c-6 120 4 280 28 440" strokeWidth="22" />
          <path d="M-20 104c180-10 380-26 680-50" strokeWidth="16" />
          <path d="M180 220c-6 60-2 130 6 200" strokeWidth="14" />
        </g>
        <path d="M-20 262C120 250 240 224 340 214s220-10 320-40" fill="none" stroke="#F4D98A" strokeWidth="2" strokeDasharray="10 12" />
        <text className="font-sans" fontSize="13" fontWeight="600" fill="#244A3C" opacity="0.55" letterSpacing="1">
          <textPath href="#main-road" startOffset="8%">STR. ECATERINA TEODOROIU</textPath>
        </text>
      </svg>
      <motion.div
        className="absolute top-[53.5%] left-[53%] flex -translate-x-1/2 -translate-y-full flex-col items-center"
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <span className="mb-2 rounded-full bg-forest px-3 py-1 text-xs font-semibold whitespace-nowrap text-cream">Afrem · nr. 57</span>
        <span className="relative grid h-16 w-16 place-items-center rounded-full rounded-br-none bg-paper shadow-[0_12px_24px_-10px_rgb(18_39_31/0.45)] rotate-45">
          <Render name="paw" className="h-11 w-11 -rotate-45" />
        </span>
      </motion.div>
    </div>
  )
}
