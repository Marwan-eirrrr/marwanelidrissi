import { forwardRef, useImperativeHandle, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/gsap'
import { colors, palette } from '../data/site'
import Logo from './Logo'

// Volets de couleur empilés façon collage, le dernier prend la couleur de la destination
const Transition = forwardRef(function Transition(_, ref) {
  const root = useRef(null)
  const label = useRef(null)

  useImperativeHandle(ref, () => ({
    cover(text, color) {
      const bars = root.current.querySelectorAll('.trans__bar')
      const order = palette.filter((c) => c !== color).concat(color)
      bars.forEach((b, i) => (b.style.background = colors[order[i]].hex))
      // sans texte (retour à l'accueil), c'est le logo qui s'affiche
      const txt = label.current.querySelector('.trans__text')
      const logo = label.current.querySelector('.trans__logo')
      txt.textContent = text || ''
      txt.style.display = text ? '' : 'none'
      logo.style.display = text ? 'none' : ''
      label.current.style.color = colors[color].on
      if (!text) {
        const svg = logo.querySelector('svg')
        svg.classList.remove('logo--flapping')
        void svg.getBoundingClientRect()
        svg.classList.add('logo--flapping')
      }
      const fast = reducedMotion()
      return new Promise((resolve) => {
        gsap
          .timeline({ onComplete: resolve })
          .set(root.current, { visibility: 'visible' })
          .fromTo(
            bars,
            { yPercent: 100, rotation: () => gsap.utils.random(-6, 6) },
            { yPercent: 0, rotation: 0, duration: fast ? 0.01 : 0.8, stagger: fast ? 0 : 0.07, ease: 'expo.inOut' }
          )
          .fromTo(label.current, { yPercent: 120 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, '-=0.3')
      })
    },
    reveal() {
      const bars = root.current.querySelectorAll('.trans__bar')
      return new Promise((resolve) => {
        gsap
          .timeline({
            onComplete: () => {
              gsap.set(root.current, { visibility: 'hidden' })
              resolve()
            },
          })
          .to(label.current, { yPercent: -120, duration: 0.5, ease: 'expo.in' })
          .to(bars, { yPercent: -100, duration: 0.8, stagger: { each: 0.06, from: 'end' }, ease: 'expo.inOut' }, '-=0.2')
      })
    },
  }))

  return (
    <div className="trans" ref={root} aria-hidden="true">
      {palette.map((c) => (
        <div key={c} className="trans__bar" />
      ))}
      <div className="trans__mask">
        <div className="trans__label" ref={label}>
          <span className="trans__text" />
          <span className="trans__logo">
            <Logo color={colors.blue.hex} />
          </span>
        </div>
      </div>
    </div>
  )
})
export default Transition
