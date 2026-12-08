import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../lib/gsap'

function Star({ color }) {
  return (
    <svg className="marquee__star" viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 4 63 36 97 38 70 59 80 94 50 74 20 94 30 59 3 38 37 36Z" fill={color} />
    </svg>
  )
}

// Bandeau défilant ; la vitesse réagit à la vitesse de scroll
export default function Marquee({ items, bg = 'var(--yellow)', fg = 'var(--ink)', star = 'var(--ink)', rotate = -2, duration = 28, reverse = false, className = '' }) {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const track = root.current.querySelector('.marquee__track')
      const tween = gsap.fromTo(
        track,
        { xPercent: reverse ? -50 : 0 },
        { xPercent: reverse ? 0 : -50, duration, ease: 'none', repeat: -1 }
      )
      // marge pour pouvoir jouer à l'envers quand on remonte
      tween.totalTime(duration * 200)
      let back
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate(self) {
          const sign = self.direction === -1 ? -1 : 1
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 6)
          tween.timeScale(boost * sign)
          back?.kill()
          back = gsap.to(tween, { timeScale: sign, duration: 0.8, ease: 'power2.out' })
        },
      })
    },
    { scope: root }
  )

  const group = (
    <div className="marquee__group">
      {items.map((t, i) => (
        <span key={i} className="marquee__item">
          {t}
          <Star color={star} />
        </span>
      ))}
    </div>
  )

  return (
    <div className={`marquee ${className}`} ref={root} style={{ '--mbg': bg, '--mfg': fg, '--rot': `${rotate}deg` }} aria-hidden="true">
      <div className="marquee__track">
        {group}
        {group}
      </div>
    </div>
  )
}
