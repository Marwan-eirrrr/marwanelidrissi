import { useRef, useState } from 'react'
import { useApp } from '../App'
import { gsap, useGSAP } from '../lib/gsap'
import { site } from '../data/site'
import FitText from '../components/FitText'
import Marquee from '../components/Marquee'
import Logo, { LOGO_COLORS, logoMarkup } from '../components/Logo'

const MAX_STARS = 50

export default function Contact() {
  const { scrollToSection } = useApp()
  const root = useRef(null)
  const stars = useRef(null)
  const [copied, setCopied] = useState(false)

  useGSAP(
    () => {
      gsap.from('.contact__line .fit', {
        yPercent: 105,
        stagger: 0.12,
        duration: 1.3,
        scrollTrigger: { trigger: '.contact__big', start: 'top 85%' },
      })
    },
    { scope: root }
  )

  // Clique n'importe où : un logo MRW tombe
  const drop = (e) => {
    if (e.target.closest('a, button')) return
    const box = root.current.getBoundingClientRect()
    const x = e.clientX - box.left
    const y = e.clientY - box.top
    const w = gsap.utils.random(56, 130)
    const h = w * (604 / 782)
    const color = LOGO_COLORS[Math.floor(Math.random() * LOGO_COLORS.length)]
    const el = document.createElement('div')
    el.className = 'fstar'
    el.innerHTML = logoMarkup(color)
    el.style.width = w + 'px'
    stars.current.appendChild(el)
    if (stars.current.children.length > MAX_STARS) stars.current.firstChild.remove()
    const floor = box.height - h - gsap.utils.random(0, 30)
    gsap.set(el, { x: x - w / 2, y: y - h / 2 })
    gsap
      .timeline()
      .from(el, { scale: 0, rotation: -180, duration: 0.4, ease: 'back.out(3)' })
      .to(el, { y: floor, rotation: gsap.utils.random(-200, 200), duration: gsap.utils.random(1, 1.6), ease: 'bounce.out' })
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email)
    } catch {
      window.location.href = `mailto:${site.email}`
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <section className="contact" id="contact" ref={root} onClick={drop} data-cursor="star">
      <Marquee items={['On travaille ensemble', 'Ecris-moi', 'Shooting', 'Contenu', 'Affiche']} bg="var(--magenta)" rotate={1.5} duration={24} />
      <div className="contact__inner">
        <p className="eyebrow">(Contact)</p>
        <h2 className="contact__big">
          <span className="contact__line">
            <FitText>ON CREE</FitText>
          </span>
          <span className="contact__line">
            <FitText>QUOI ?</FitText>
          </span>
        </h2>

        <div className="contact__row">
          <button className="contact__mail" onClick={copy} data-cursor="copy">
            {site.email}
            <span className={`contact__copied hand ${copied ? 'is-on' : ''}`}>copié !</span>
          </button>
          <a className="contact__mailto" href={`mailto:${site.email}`}>
            Ouvrir le mail ↗
          </a>
        </div>

        <ul className="contact__socials">
          {site.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.label} ↗
              </a>
            </li>
          ))}
        </ul>

        <p className="contact__hint hand">clique n’importe où ✶</p>
      </div>

      <footer className="footer">
        <span className="footer__brand">
          <span className="flap">
            <Logo color={LOGO_COLORS[3]} />
          </span>
          © {new Date().getFullYear()} {site.firstName} {site.lastName}
        </span>
        <span>{site.role} — {site.location}</span>
        <button onClick={() => scrollToSection('top')}>Retour en haut ↑</button>
      </footer>
      <div className="contact__stars" ref={stars} aria-hidden="true" />
    </section>
  )
}
