import { useRef } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/gsap'

// Gribouillis dessinés à la main (référence : annotations bleues du moodboard)
const SHAPES = {
  circle: {
    vb: '0 0 400 160',
    d: ['M30 92 C 20 40, 140 14, 240 18 C 330 22, 392 52, 380 96 C 368 138, 250 152, 160 146 C 70 140, 12 120, 24 80 C 34 50, 90 32, 150 28'],
  },
  underline: { vb: '0 0 400 40', d: ['M6 26 C 60 12, 110 34, 170 22 S 280 8, 330 22 S 380 30, 394 16'] },
  double: {
    vb: '0 0 400 60',
    d: ['M8 22 C 80 10, 200 30, 392 14', 'M30 46 C 120 34, 260 50, 370 38'],
  },
  arrow: { vb: '0 0 200 130', d: ['M12 18 C 70 6, 150 30, 168 104', 'M136 88 L 170 110 L 186 70'] },
  arrowLeft: { vb: '0 0 200 130', d: ['M188 20 C 130 8, 50 30, 32 104', 'M64 88 L 30 110 L 14 70'] },
  star: { vb: '0 0 100 100', d: ['M50 6 L 61 37 L 95 39 L 68 59 L 79 93 L 50 73 L 21 93 L 32 59 L 5 39 L 39 37 Z'] },
  cross: { vb: '0 0 100 100', d: ['M14 18 C 40 40, 62 62, 88 86', 'M86 14 C 60 42, 40 60, 12 88'] },
  crown: { vb: '0 0 160 110', d: ['M14 92 L 22 26 L 56 66 L 80 14 L 104 66 L 140 26 L 146 92 Z', 'M20 104 C 60 98, 100 98, 142 104'] },
  spark: { vb: '0 0 100 100', d: ['M50 8 L 50 92', 'M14 30 L 86 70', 'M14 70 L 86 30'] },
  scrawl: {
    vb: '0 0 260 100',
    d: ['M10 60 C 30 10, 50 110, 70 50 S 110 10, 130 60 S 170 100, 190 40 S 230 20, 250 70'],
  },
  loop: { vb: '0 0 300 80', d: ['M6 60 C 40 60, 60 10, 90 20 C 120 30, 70 70, 100 64 C 140 56, 160 14, 190 24 C 220 34, 170 70, 210 62 C 240 56, 270 30, 294 34'] },
}

export default function Scribble({ type = 'circle', color = 'var(--blue)', stroke = 6, className = '', trigger = 'scroll', delay = 0, duration = 1, style }) {
  const ref = useRef(null)
  const shape = SHAPES[type]

  useGSAP(
    () => {
      const paths = ref.current.querySelectorAll('path')
      if (reducedMotion()) return gsap.set(paths, { strokeDashoffset: 0 })
      const tween = {
        strokeDashoffset: 0,
        duration,
        delay,
        ease: 'power2.inOut',
        stagger: 0.18,
      }
      if (trigger === 'scroll') tween.scrollTrigger = { trigger: ref.current, start: 'top 88%' }
      if (trigger === 'none') return
      gsap.fromTo(paths, { strokeDashoffset: 1 }, tween)
    },
    { scope: ref }
  )

  return (
    <svg ref={ref} className={`scribble ${className}`} viewBox={shape.vb} fill="none" aria-hidden="true" style={style}>
      {shape.d.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength="1"
          style={{ stroke: color }}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="1"
          strokeDashoffset={trigger === 'none' ? 0 : 1}
        />
      ))}
    </svg>
  )
}
