import { useEffect, useRef } from 'react'
import { useApp } from '../App'
import { gsap, SplitText, useGSAP, reducedMotion } from '../lib/gsap'
import { getProject, projectIndex, projects } from '../data/projects'
import { colors, site } from '../data/site'
import { videoUrl } from '../lib/media'
import FitText from '../components/FitText'
import Img from '../components/Img'
import Scribble from '../components/Scribble'

const SIZES = {
  full: '100vw',
  duo: '(max-width: 768px) 100vw, 50vw',
  'duo-offset': '(max-width: 768px) 100vw, 50vw',
  trio: '(max-width: 768px) 100vw, 33vw',
  'solo-left': '(max-width: 768px) 100vw, 55vw',
  'solo-right': '(max-width: 768px) 100vw, 55vw',
}

// Vidéo muette qui ne joue que lorsqu'elle est à l'écran
function AutoVideo({ name }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      src={videoUrl(name)}
      poster={`${import.meta.env.BASE_URL}media/${name}.jpg`}
      muted
      loop
      playsInline
      preload="metadata"
    />
  )
}

function System() {
  const swatches = [
    ['BACKROOM', colors.blue.hex],
    ['ANNIV E', colors.yellow.hex],
    ['MONTROUGE', colors.magenta.hex],
    ['BARBECUE', '#FFFFFF'],
  ]
  return (
    <section className="psys">
      <p className="eyebrow">(Le système)</p>
      <div className="psys__grid">
        <div className="psys__type">
          <p className="psys__aa">Aa</p>
          <p className="psys__name">Akira Expanded</p>
          <p className="psys__desc">Capitales étendues, titre et date à la même taille, centrés.</p>
        </div>
        <ul className="psys__swatches">
          {swatches.map(([n, c]) => (
            <li key={n} style={{ '--s': c }}>
              <span className="psys__chip" />
              <span className="psys__label">{n}</span>
              <span className="psys__hex">{c}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="psys__rule hand">1 photo + 1 titre + 1 date + 1 couleur = 1 soirée</p>
    </section>
  )
}

export default function Project({ slug }) {
  const { go } = useApp()
  const root = useRef(null)
  const p = getProject(slug)
  const i = projectIndex(slug)
  const next = projects[(i + 1) % projects.length]
  const c = colors[p.color]
  const nc = colors[next.color]

  useGSAP(
    () => {
      const motion = !reducedMotion()
      const split = SplitText.create(root.current.querySelector('.proj__title .fit'), { type: 'chars', mask: 'chars' })
      const tl = gsap.timeline({ delay: 0.75 })
      tl.from(split.chars, { yPercent: 110, stagger: 0.03, duration: 1.2 })
        .from('.proj__meta > div, .proj__kicker, .proj__back', { y: 30, opacity: 0, stagger: 0.06, duration: 0.9 }, 0.3)
        .fromTo('.proj__cover', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.inOut' }, 0.2)
        .from('.proj__cover img', { scale: 1.3, duration: 1.8, ease: 'expo.out' }, 0.4)

      if (!motion) return

      gsap.to('.proj__cover img', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: { trigger: '.proj__cover', start: 'top top', end: 'bottom top', scrub: true },
      })

      gsap.utils.toArray('.gimg').forEach((fig) => {
        gsap.fromTo(
          fig,
          { clipPath: 'inset(15% 8% 15% 8%)', opacity: 0.3 },
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: fig, start: 'top 85%' } }
        )
        gsap.fromTo(
          fig.querySelector('img, video'),
          { yPercent: -8, scale: 1.15 },
          { yPercent: 8, scale: 1.15, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true } }
        )
      })

      gsap.from('.proj__intro-big', { y: 60, opacity: 0, duration: 1.2, scrollTrigger: { trigger: '.proj__intro', start: 'top 80%' } })
      gsap.from('.proj__next .fit', { yPercent: 100, duration: 1.2, scrollTrigger: { trigger: '.proj__next', start: 'top 85%' } })
    },
    { scope: root }
  )

  return (
    <article className="proj" ref={root} style={{ '--c': c.hex, '--on': c.on }}>
      <header className="proj__head">
        <div className="proj__top">
          <button className="proj__back" onClick={() => go({ name: 'home', section: 'travaux' })} data-cursor="back">
            ← Retour aux travaux
          </button>
          <p className="proj__kicker">
            ({String(i + 1).padStart(2, '0')}) — {p.kicker}
          </p>
        </div>
        <h1 className="proj__title">
          <FitText>{p.title}</FitText>
        </h1>
        <dl className="proj__meta">
          <div>
            <dt>Client</dt>
            <dd>{p.client}</dd>
          </div>
          <div>
            <dt>Rôle</dt>
            <dd>
              {p.role.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </dd>
          </div>
          <div>
            <dt>Année</dt>
            <dd>{p.year}</dd>
          </div>
          <div>
            <dt>Contexte</dt>
            <dd>{p.place}</dd>
          </div>
        </dl>
      </header>

      <figure className="proj__cover">
        <Img name={p.cover} sizes="100vw" eager alt={`${p.title} — image principale`} style={{ objectPosition: p.coverPos }} />
      </figure>

      <section className="proj__intro">
        <p className="proj__intro-big">{p.intro}</p>
        <div className="proj__intro-side">
          <p>{p.body}</p>
          <p className="proj__note hand">
            {p.note}
            <Scribble type="underline" color="var(--c)" stroke={6} />
          </p>
        </div>
      </section>

      {p.system && <System />}

      {p.slug === 'club-5c' && site.club5c && (
        <section className="pinsta">
          <a href={site.club5c} target="_blank" rel="noreferrer" className="pinsta__link" data-cursor="view" data-cursor-label="Suivre">
            <span className="pinsta__label">Le compte</span>
            <span className="pinsta__handle">Suivre CLUB 5C sur Instagram ↗</span>
          </a>
        </section>
      )}

      <section className="proj__gallery">
        {p.gallery.map((row, ri) => (
          <div key={ri} className={`grow grow--${row.type}`}>
            {row.imgs.map((item) =>
              typeof item === 'string' ? (
                <figure className="gimg" key={item}>
                  <Img name={item} sizes={SIZES[row.type]} alt={`${p.title}`} />
                </figure>
              ) : (
                <figure className="gimg gimg--video" key={item.video}>
                  <AutoVideo name={item.video} />
                </figure>
              )
            )}
            {row.caption && <p className="grow__cap">{row.caption}</p>}
          </div>
        ))}
      </section>

      <button
        className="proj__next"
        style={{ '--nc': nc.hex, '--non': nc.on }}
        onClick={() => go({ name: 'project', slug: next.slug })}
        data-cursor="view"
        data-cursor-color={nc.hex}
      >
        <span className="proj__next-label">Projet suivant →</span>
        <span className="proj__next-title">
          <FitText>{next.title}</FitText>
        </span>
        <span className="proj__next-img">
          <Img name={next.cover} sizes="40vw" alt="" style={{ objectPosition: next.coverPos }} />
        </span>
      </button>
    </article>
  )
}
