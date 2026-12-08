import { useRef } from 'react'
import { useApp } from '../App'
import { gsap, Draggable, SplitText, useGSAP, reducedMotion, isTouch } from '../lib/gsap'
import { colors, palette, site } from '../data/site'
import { mediaUrl } from '../lib/media'
import FitText from '../components/FitText'
import Scribble from '../components/Scribble'

// x / y en % de la scène, w en vw (desktop) — m = position mobile
const CARDS = [
  { img: 'qloud-car', slug: 'qloudlight', x: 3, y: 15, w: 13, r: -7, tape: true, m: [2, 14, 34] },
  { img: 'affiche-montrouge', slug: 'club-5c', x: 20, y: 64, w: 19, r: 4, border: true, m: [4, 70, 48] },
  { img: 'tapis-filles', slug: 'tapis-rouge', x: 39, y: 9, w: 11, r: 3, m: [38, 9, 28] },
  { img: 'sonata-cheers', slug: 'le-sonata', x: 61, y: 60, w: 12, r: -5, tape: true, m: [56, 64, 34] },
  { img: 'live-yellow', slug: 'live', x: 82, y: 11, w: 11, r: 6, border: true, m: [68, 13, 28] },
  { img: 'portrait-blue', slug: 'portraits', x: 85, y: 60, w: 11, r: -3, tape: true, m: null },
  { img: 'archive-birthday', slug: null, x: 2, y: 70, w: 14, r: -3, border: true, sticker: 'moi, déjà sérieux', m: null },
  { img: 'rue-neptune', slug: 'carnet-de-rue', x: 56, y: 12, w: 9, r: -8, m: null },
  { img: 'qloud-sticker', slug: 'qloudlight', x: 72, y: 28, w: 12, r: 9, cut: true, m: null },
]
export const HERO_IMAGES = CARDS.map((c) => c.img)

export default function Hero() {
  const { go, ready } = useApp()
  const root = useRef(null)

  useGSAP(
    () => {
      const cards = gsap.utils.toArray('.hcard')
      const swatches = gsap.utils.toArray('.hero__sq')
      const motion = !reducedMotion()

      // rotations initiales (gérées par GSAP pour ne pas entrer en conflit avec Draggable)
      cards.forEach((c, i) => gsap.set(c, { rotation: CARDS[i].r }))

      const split = SplitText.create(root.current.querySelectorAll('.hero__line'), { type: 'chars', mask: 'chars' })
      gsap.set(split.chars, { yPercent: 110 })
      gsap.set(cards, { autoAlpha: 0 })
      gsap.set('.hero__meta > *, .hero__hint', { autoAlpha: 0, y: 20 })
      gsap.set(swatches, { scale: 0 })

      if (!ready) return

      const tl = gsap.timeline({ delay: 0.15 })
      tl.to(split.chars, { yPercent: 0, duration: 1.2, stagger: 0.025, ease: 'expo.out' })
        .fromTo(
          cards,
          { autoAlpha: 0, y: () => innerHeight * 0.7, rotation: () => gsap.utils.random(-50, 50), scale: 0.6 },
          {
            autoAlpha: 1,
            y: 0,
            rotation: (i) => CARDS[i].r,
            scale: 1,
            duration: motion ? 1.4 : 0.01,
            stagger: { each: 0.07, from: 'random' },
            ease: 'expo.out',
          },
          0.25
        )
        .to(swatches, { scale: 1, stagger: 0.06, duration: 0.6, ease: 'back.out(3)' }, 0.8)
        .to('.hero__meta > *, .hero__hint', { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.8 }, 0.9)

      // Drag & drop avec inertie
      let z = 10
      const drags = Draggable.create([...cards, ...swatches], {
        type: 'x,y',
        bounds: root.current,
        inertia: true,
        edgeResistance: 0.75,
        onPress() {
          this.target.style.zIndex = ++z
          gsap.to(this.target, { scale: 1.06, duration: 0.3, ease: 'power3.out' })
          this.target.classList.add('is-held')
        },
        onRelease() {
          gsap.to(this.target, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.5)' })
          this.target.classList.remove('is-held')
        },
        onDrag() {
          // légère rotation selon la direction du mouvement
          const rot = gsap.utils.clamp(-14, 14, this.deltaX * 0.8)
          gsap.to(this.target, { rotation: (Number(this.target.dataset.r) || 0) + rot, duration: 0.4, overwrite: 'auto' })
        },
        onDragEnd() {
          gsap.to(this.target, { rotation: Number(this.target.dataset.r) || 0, duration: 1, ease: 'elastic.out(1, 0.4)' })
        },
        onClick() {
          const slug = this.target.dataset.slug
          if (slug) go({ name: 'project', slug })
        },
      })

      // Parallaxe souris sur le contenu des cartes
      let onMove
      if (motion && !isTouch()) {
        const inners = cards.map((c) => ({
          x: gsap.quickTo(c.firstElementChild, 'x', { duration: 1, ease: 'power3' }),
          y: gsap.quickTo(c.firstElementChild, 'y', { duration: 1, ease: 'power3' }),
          d: gsap.utils.random(8, 26),
        }))
        onMove = (e) => {
          const nx = e.clientX / innerWidth - 0.5
          const ny = e.clientY / innerHeight - 0.5
          inners.forEach((p) => {
            p.x(-nx * p.d)
            p.y(-ny * p.d)
          })
        }
        window.addEventListener('pointermove', onMove)
      }

      // Le nom s'écarte en scrollant
      if (motion) {
        gsap.to('.hero__l1', {
          yPercent: -30,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
        gsap.to('.hero__l2', {
          yPercent: 40,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      }

      return () => {
        drags.forEach((d) => d.kill())
        if (onMove) window.removeEventListener('pointermove', onMove)
      }
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true }
  )

  return (
    <section className="hero" id="top" ref={root}>
      <h1 className="hero__name" aria-label={`${site.firstName} ${site.lastName}, ${site.role}`}>
        <span className="hero__row">
          <FitText className="hero__line hero__l1" aria-hidden="true">
            {site.firstName.toUpperCase()}
          </FitText>
        </span>
        <span className="hero__row">
          <FitText className="hero__line hero__l2" aria-hidden="true">
            {site.lastName.toUpperCase()}
          </FitText>
        </span>
      </h1>

      <div className="hero__meta">
        <p className="hero__role">
          <strong>{site.role}</strong>
          <span>{site.disciplines.join(' · ')}</span>
        </p>
        <p className="hero__loc">
          <span>{site.location}</span>
          <span>Portfolio — 2026</span>
        </p>
      </div>

      <p className="hero__hint hand">
        attrape les images
        <Scribble type="arrowLeft" color="var(--ink)" stroke={5} trigger="none" className="hero__hint-arrow" />
      </p>

      <div className="hero__table">
        {CARDS.map((c, i) => (
          <figure
            key={c.img}
            className={`hcard ${c.border ? 'hcard--border' : ''} ${c.cut ? 'hcard--cut' : ''} ${c.m ? '' : 'hcard--desk'}`}
            data-slug={c.slug || ''}
            data-r={c.r}
            data-cursor="drag"
            data-cursor-label={c.slug ? 'Glisser / Voir' : 'Glisser'}
            style={{
              '--x': `${c.x}%`,
              '--y': `${c.y}%`,
              '--w': `${c.w}vw`,
              '--mx': c.m ? `${c.m[0]}%` : '0',
              '--my': c.m ? `${c.m[1]}%` : '0',
              '--mw': c.m ? `${c.m[2]}vw` : '0',
              zIndex: i + 1,
            }}
          >
            <div className="hcard__in">
              <img src={mediaUrl(c.img, true)} alt="" draggable={false} />
              {c.tape && <span className="tape" />}
              {c.sticker && <figcaption className="hcard__sticker hand">{c.sticker}</figcaption>}
            </div>
          </figure>
        ))}
        {palette.map((c, i) => (
          <span
            key={c}
            className="hero__sq"
            data-cursor="drag"
            data-r="0"
            style={{ background: colors[c].hex, '--i': i }}
          />
        ))}
      </div>
    </section>
  )
}
