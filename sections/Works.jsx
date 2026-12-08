import { useRef } from 'react'
import { useApp } from '../App'
import { gsap, useGSAP, reducedMotion, isTouch } from '../lib/gsap'
import { projects } from '../data/projects'
import { colors } from '../data/site'
import { mediaUrl, preload } from '../lib/media'
import FitText from '../components/FitText'
import Img from '../components/Img'
import Scribble from '../components/Scribble'

const POOL = 14

export default function Works() {
  const { go } = useApp()
  const root = useRef(null)
  const trail = useRef(null)
  const active = useRef(null)

  useGSAP(
    () => {
      const rows = gsap.utils.toArray('.wrow')
      gsap.from(rows, {
        yPercent: 60,
        opacity: 0,
        stagger: 0.07,
        duration: 1.1,
        scrollTrigger: { trigger: '.works__list', start: 'top 80%' },
      })
      gsap.from('.works__title .fit', {
        yPercent: 100,
        duration: 1.2,
        scrollTrigger: { trigger: '.works__head', start: 'top 85%' },
      })

      if (isTouch() || reducedMotion()) return

      // Traînée d'images qui suit le curseur
      const imgs = gsap.utils.toArray('.trail img')
      let idx = 0
      let last = { x: 0, y: 0 }
      let counter = 0
      const list = root.current.querySelector('.works__list')

      const move = (e) => {
        const p = active.current
        if (!p) return
        const dx = e.clientX - last.x
        const dy = e.clientY - last.y
        if (Math.hypot(dx, dy) < 90) return
        last = { x: e.clientX, y: e.clientY }
        const el = imgs[idx++ % POOL]
        el.src = mediaUrl(p.preview[counter++ % p.preview.length], true)
        gsap.killTweensOf(el)
        gsap.set(el, { x: e.clientX, y: e.clientY, xPercent: -50, yPercent: -50, zIndex: idx, opacity: 1 })
        gsap
          .timeline()
          .fromTo(
            el,
            { scale: 0.2, rotation: gsap.utils.random(-14, 14) },
            { scale: 1, rotation: gsap.utils.random(-6, 6), duration: 0.6, ease: 'expo.out' }
          )
          .to(el, { opacity: 0, scale: 0.7, yPercent: -20, duration: 0.6, ease: 'power2.in' }, 0.55)
      }
      list.addEventListener('pointermove', move)
      return () => list.removeEventListener('pointermove', move)
    },
    { scope: root }
  )

  const enter = (p) => {
    active.current = p
    preload(p.preview)
  }

  return (
    <section className="works" id="travaux" ref={root}>
      <header className="works__head">
        <p className="eyebrow">(Travaux sélectionnés — {String(projects.length).padStart(2, '0')})</p>
        <h2 className="works__title">
          <FitText>TRAVAUX</FitText>
        </h2>
        <div className="works__aside">
          <p>Lookbooks, shootings, affiches, concerts. Clique pour ouvrir un projet.</p>
          <Scribble type="underline" color="var(--blue)" stroke={5} />
        </div>
      </header>

      <ul className="works__list" onPointerLeave={() => (active.current = null)}>
        {projects.map((p, i) => (
          <li key={p.slug}>
            <button
              className="wrow"
              style={{ '--c': colors[p.color].hex, '--on': colors[p.color].on }}
              data-cursor="view"
              data-cursor-color={colors[p.color].hex}
              onPointerEnter={() => enter(p)}
              onFocus={() => enter(p)}
              onClick={() => go({ name: 'project', slug: p.slug })}
            >
              <span className="wrow__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="wrow__title">{p.title}</span>
              <span className="wrow__tags">{p.tags.join(' / ')}</span>
              <span className="wrow__year">{p.year}</span>
              <span className="wrow__thumb">
                <Img name={p.cover} sizes="40vw" style={{ objectPosition: p.coverPos }} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      <div className="trail" ref={trail} aria-hidden="true">
        {Array.from({ length: POOL }, (_, i) => (
          <img key={i} alt="" />
        ))}
      </div>
    </section>
  )
}
