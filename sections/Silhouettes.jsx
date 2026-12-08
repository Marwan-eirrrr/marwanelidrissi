import { useEffect, useRef } from 'react'
import { useApp } from '../App'
import { gsap, useGSAP, isTouch } from '../lib/gsap'
import { colors } from '../data/site'
import { maskUrl } from '../lib/media'
import Img from '../components/Img'
import FitText from '../components/FitText'

const PANELS = [
  { img: 'portrait-fur', color: 'red', slug: 'portraits', label: 'Portraits' },
  { img: 'qloud-car', color: 'yellow', slug: 'qloudlight', label: 'QLOUDLIGHT' },
  { img: 'portrait-blue', color: 'magenta', slug: 'portraits', label: 'Portraits' },
]

// Une photo, une silhouette en aplat de couleur, et une lampe torche qui révèle l'original
export function SilPanel({ img, color, label, onOpen, className = '', sizes = '(max-width: 768px) 90vw, 33vw' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    const pos = { x: el.clientWidth / 2, y: el.clientHeight / 2, r: 0 }
    const target = { x: pos.x, y: pos.y, r: 0 }
    const touch = isTouch()
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.16
      pos.y += (target.y - pos.y) * 0.16
      pos.r += (target.r - pos.r) * 0.12
      el.style.setProperty('--x', pos.x + 'px')
      el.style.setProperty('--y', pos.y + 'px')
      el.style.setProperty('--r', pos.r + 'px')
    }
    gsap.ticker.add(tick)
    const radius = () => Math.max(el.clientWidth, el.clientHeight) * (touch ? 1.2 : 0.28)
    const move = (e) => {
      const b = el.getBoundingClientRect()
      target.x = e.clientX - b.left
      target.y = e.clientY - b.top
    }
    const enter = (e) => {
      move(e)
      if (!touch) target.r = radius()
    }
    const leave = () => (target.r = 0)
    const tap = (e) => {
      if (!touch) return
      move(e)
      target.r = target.r > 0 ? 0 : radius()
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerenter', enter)
    el.addEventListener('pointerleave', leave)
    el.addEventListener('pointerdown', tap)
    return () => {
      gsap.ticker.remove(tick)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerenter', enter)
      el.removeEventListener('pointerleave', leave)
      el.removeEventListener('pointerdown', tap)
    }
  }, [])

  return (
    <figure
      ref={ref}
      className={`silp ${className}`}
      style={{ '--c': colors[color].hex }}
      data-cursor={onOpen ? 'view' : 'star'}
      data-cursor-label={onOpen ? 'Voir' : undefined}
      onClick={() => !isTouch() && onOpen?.()}
    >
      <Img name={img} className="silp__base" sizes={sizes} alt="" />
      <div className="silp__shape" style={{ WebkitMaskImage: `url(${maskUrl(img)})`, maskImage: `url(${maskUrl(img)})` }} />
      <div className="silp__reveal">
        <Img name={img} sizes={sizes} alt={label} />
      </div>
      {label && <figcaption className="silp__cap">{label}</figcaption>}
    </figure>
  )
}

export default function Silhouettes() {
  const { go } = useApp()
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('.silp', {
        yPercent: 25,
        rotation: (i) => [-4, 2, 5][i],
        opacity: 0,
        stagger: 0.12,
        duration: 1.4,
        scrollTrigger: { trigger: '.sil__grid', start: 'top 80%' },
      })
      gsap.from('.sil__title .fit', {
        yPercent: 100,
        stagger: 0.1,
        duration: 1.2,
        scrollTrigger: { trigger: '.sil__head', start: 'top 80%' },
      })
    },
    { scope: root }
  )

  return (
    <section className="sil" ref={root} aria-label="Silhouettes">
      <div className="sil__head">
        <h2 className="sil__title">
          <span className="sil__mask">
            <FitText>REGARDE</FitText>
          </span>
          <span className="sil__mask">
            <FitText>MIEUX.</FitText>
          </span>
        </h2>
        <p className="sil__lead">
          Chaque silhouette cache une image.
          <span className="hand"> {isTouch() ? 'touche pour révéler' : 'passe la lampe dessus'}</span>
        </p>
      </div>
      <div className="sil__grid">
        {PANELS.map((p, i) => (
          <SilPanel key={i} {...p} onOpen={() => go({ name: 'project', slug: p.slug })} />
        ))}
      </div>
    </section>
  )
}
