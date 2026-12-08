import { useMemo, useRef } from 'react'
import { gsap, useGSAP, reducedMotion } from '../lib/gsap'
import { colors, palette, site } from '../data/site'
import { mediaUrl, maskUrl, preload } from '../lib/media'
import { HERO_IMAGES } from '../sections/Hero'
import FitText from './FitText'
import Logo, { LOGO_COLORS } from './Logo'

// « Rafale » : un viseur, une rafale de photos qui s'empilent en collage,
// des mots qui claquent, un flash… puis l'affiche se déchire pour révéler le site.

const BURST = [
  { img: 'qloud-car', mask: 'yellow' },
  { img: 'affiche-montrouge' },
  { img: 'portrait-fur', mask: 'red' },
  { img: 'tapis-filles' },
  { img: 'live-yellow' },
  { img: 'portrait-blue', mask: 'magenta' },
  { img: 'sonata-cheers' },
  { img: 'archive-cars', mask: 'blue' },
  { img: 'affiche-backroom' },
  { img: 'qloud-walk', mask: 'green' },
  { img: 'rue-neptune' },
  { img: 'portrait-sunset', mask: 'red' },
  { img: 'tapis-solo-2' },
  { img: 'qloud-affiche' },
  { img: 'sonata-bite', mask: 'yellow' },
  { img: 'archive-birthday', mask: 'magenta' },
]
const WORDS = ['PHOTO', 'VIDEO', 'AFFICHES', 'DA', 'CONTENU', 'CLUB 5C', 'SHOOTING']

// bord déchiré : une ligne en zigzag irrégulière autour de 50 %
function tear() {
  const pts = []
  for (let x = 0; x <= 100; x += 2.5) pts.push([x, 50 + (Math.random() - 0.5) * 6 + Math.sin(x / 7) * 1.5])
  const line = (dy) => pts.map(([x, y]) => `${x}% ${y + dy}%`)
  return {
    top: `polygon(0% 0%, 100% 0%, ${line(0).reverse().join(', ')})`,
    topFiber: `polygon(0% 0%, 100% 0%, ${line(1.4).reverse().join(', ')})`,
    bottom: `polygon(${line(0).join(', ')}, 100% 100%, 0% 100%)`,
    bottomFiber: `polygon(${line(-1.4).join(', ')}, 100% 100%, 0% 100%)`,
  }
}

function Paper() {
  return (
    <div className="lb__paperin">
      <p className="lb__ptop">
        <span>Portfolio</span>
        <span className="lb__pbadge">
          <Logo color="#001EFF" />
        </span>
        <span>2026</span>
      </p>
      <div className="lb__namebox">
        <FitText className="lb__name">{site.firstName.toUpperCase()}</FitText>
      </div>
      <p className="lb__sub">{site.lastName.toUpperCase()}</p>
      <p className="lb__pbot">
        <span>{site.role}</span>
        <span>Photo · Video · DA · Affiches</span>
      </p>
    </div>
  )
}

export default function Loader({ onReveal, onFinish }) {
  const root = useRef(null)
  const num = useRef(null)
  const word = useRef(null)
  const shutter = useRef(null)
  const poly = useMemo(tear, [])

  useGSAP(
    () => {
      const shots = gsap.utils.toArray('.lb__shot')
      const loaded = new Set()
      BURST.forEach((b, i) => {
        const im = new Image()
        im.onload = () => loaded.add(i)
        im.src = mediaUrl(b.img, true)
      })
      BURST.filter((b) => b.mask).forEach((b) => {
        const m = new Image()
        m.src = maskUrl(b.img)
      })

      let ready = false
      Promise.race([
        Promise.all([document.fonts.ready, preload(HERO_IMAGES)]),
        new Promise((r) => setTimeout(r, 6000)),
      ]).then(() => (ready = true))

      let count = 0
      let cursor = 0
      let z = 1
      let steps = 0
      let done = false
      let call

      gsap.set(shots, { autoAlpha: 0, xPercent: -50, yPercent: -50 })
      gsap.set('.lb__half', { autoAlpha: 0 })
      gsap.set(word.current, { autoAlpha: 0 })

      const vw = () => innerWidth
      const vh = () => innerHeight

      const shoot = () => {
        // prochaine photo chargée
        let idx = -1
        for (let k = 0; k < BURST.length; k++) {
          const c = (cursor + k) % BURST.length
          if (loaded.has(c)) {
            idx = c
            break
          }
        }
        if (idx === -1) return
        cursor = idx + 1
        const el = shots[idx]
        gsap.killTweensOf(el)
        gsap.set(el, {
          autoAlpha: 1,
          x: gsap.utils.random(-0.24, 0.24) * vw(),
          y: gsap.utils.random(-0.16, 0.16) * vh(),
          rotation: gsap.utils.random(-16, 16),
          zIndex: ++z,
        })
        gsap.fromTo(el, { scale: 1.35 }, { scale: 1, duration: 0.28, ease: 'power4.out' })
        gsap.fromTo(shutter.current, { opacity: 0.85 }, { opacity: 0, duration: 0.14, ease: 'none' })
        num.current.style.color = colors[palette[steps % palette.length]].hex
      }

      const slam = () => {
        const w = word.current
        w.textContent = WORDS[Math.floor(steps / 3) % WORDS.length]
        w.style.color = colors[palette[(steps + 2) % palette.length]].hex
        gsap.fromTo(
          w,
          { autoAlpha: 0, scale: 2.6, rotation: gsap.utils.random(-12, 12) },
          { autoAlpha: 1, scale: 1, rotation: gsap.utils.random(-6, 6), duration: 0.22, ease: 'power4.out', zIndex: z + 1 }
        )
      }

      const step = () => {
        if (done) return
        shoot()
        if (steps % 3 === 0) slam()
        steps++
        const cap = ready ? 100 : 93
        count = Math.min(cap, count + Math.round(gsap.utils.random(5, 10)))
        num.current.textContent = String(count).padStart(3, '0')
        if (count >= 100) return finale()
        const interval = Math.max(0.075, 0.2 - steps * 0.012)
        call = gsap.delayedCall(interval, step)
      }

      const finale = () => {
        done = true
        const tl = gsap.timeline()
        const logo = root.current.querySelector('.lb__logo')
        const svg = logo.querySelector('svg')
        tl.to(word.current, { autoAlpha: 0, duration: 0.1 })
          .set(logo, { zIndex: z + 10 })
          .fromTo(logo, { autoAlpha: 1, scale: 2.4, rotation: 25 }, { scale: 1, rotation: -4, duration: 0.35, ease: 'power4.out' })
          .add(() => svg.classList.add('logo--flapping'), '<')
        ;[...LOGO_COLORS, '#FF00E1'].forEach((c, i) => tl.add(() => svg.style.setProperty('--lc', c), `<${i ? 0.07 : 0}`))
        tl.to('.lb__flash', { opacity: 1, duration: 0.07, ease: 'none' }, '+=0.12')
          .set('.lb__stage', { autoAlpha: 0 })
          .set('.lb__half', { autoAlpha: 1 })
          .fromTo('.lb__name', { scale: 1.5 }, { scale: 1, duration: 0.7, ease: 'expo.out' })
          .to('.lb__flash', { opacity: 0, duration: 0.6, ease: 'power2.out' }, '<')
          .add(() => onReveal(), '+=0.35')
          .to('.lb__half--top', { yPercent: -108, rotation: -4, duration: 1.15, ease: 'expo.inOut' }, '<')
          .to('.lb__half--bottom', { yPercent: 108, rotation: 3, duration: 1.15, ease: 'expo.inOut' }, '<')
          .add(() => onFinish())
      }

      // cliquer = déclencher une photo de plus
      const onDown = () => {
        if (done) return
        shoot()
        slam()
        steps++
      }
      root.current.addEventListener('pointerdown', onDown)

      if (reducedMotion()) {
        count = 99
        gsap.delayedCall(0.4, () => {
          ready = true
          finale()
        })
      } else {
        gsap.from('.lb__corner', { scale: 0, duration: 0.5, stagger: 0.05, ease: 'back.out(3)' })
        gsap.from('.lb__ui > *', { autoAlpha: 0, y: 10, duration: 0.4, stagger: 0.05 })
        const logo = root.current.querySelector('.lb__logo')
        gsap
          .timeline()
          .fromTo(logo, { autoAlpha: 1, scale: 0, rotation: -120 }, { scale: 1, rotation: 0, duration: 0.6, ease: 'back.out(2)' })
          .add(() => logo.querySelector('svg').classList.add('logo--flapping'))
          .to(logo, { scale: 0, rotation: 60, duration: 0.3, ease: 'power3.in' }, '+=0.45')
          .add(() => logo.querySelector('svg').classList.remove('logo--flapping'))
          .set(logo, { autoAlpha: 0 })
        call = gsap.delayedCall(1.3, step)
      }

      return () => {
        call?.kill()
        root.current?.removeEventListener('pointerdown', onDown)
      }
    },
    { scope: root }
  )

  return (
    <div className="lb" ref={root} aria-hidden="true">
      {/* Étape 1 : le viseur et la rafale */}
      <div className="lb__stage">
        <div className="lb__shots">
          {BURST.map((b) => (
            <div key={b.img} className={`lb__shot ${b.mask ? 'lb__shot--sil' : ''}`}>
              <img src={mediaUrl(b.img, true)} alt="" draggable={false} />
              {b.mask && (
                <span
                  className="lb__sil"
                  style={{
                    background: colors[b.mask].hex,
                    WebkitMaskImage: `url(${maskUrl(b.img)})`,
                    maskImage: `url(${maskUrl(b.img)})`,
                  }}
                />
              )}
            </div>
          ))}
        </div>
        <p className="lb__word" ref={word} />
        <div className="lb__logo">
          <Logo color="#FF00E1" />
        </div>
        <div className="lb__finder">
          <span className="lb__corner lb__corner--tl" />
          <span className="lb__corner lb__corner--tr" />
          <span className="lb__corner lb__corner--bl" />
          <span className="lb__corner lb__corner--br" />
          <span className="lb__cross" />
        </div>
        <div className="lb__ui">
          <span className="lb__rec">● REC</span>
          <span className="lb__id">
            {site.firstName} {site.lastName}
          </span>
          <span className="lb__bat">▮▮▮▯</span>
          <span className="lb__exif">ISO 400 · 1/125 · F2.8</span>
          <span className="lb__hint">clique pour shooter</span>
          <span className="lb__num" ref={num}>
            000
          </span>
        </div>
        <div className="lb__shutter" ref={shutter} />
      </div>

      {/* Étape 2 : l'affiche qui se déchire */}
      <div className="lb__half lb__half--top">
        <div className="lb__fiber" style={{ clipPath: poly.topFiber }} />
        <div className="lb__paper" style={{ clipPath: poly.top }}>
          <Paper />
        </div>
      </div>
      <div className="lb__half lb__half--bottom">
        <div className="lb__fiber" style={{ clipPath: poly.bottomFiber }} />
        <div className="lb__paper" style={{ clipPath: poly.bottom }}>
          <Paper />
        </div>
      </div>

      <div className="lb__flash" />
    </div>
  )
}
