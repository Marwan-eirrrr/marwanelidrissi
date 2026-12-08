import { useCallback, useEffect, useRef, useState } from 'react'
import { useApp } from '../App'
import { gsap, useGSAP, reducedMotion } from '../lib/gsap'
import { colors, palette } from '../data/site'
import { mediaUrl } from '../lib/media'
import Img from '../components/Img'
import Scribble from '../components/Scribble'

const POSTERS = [
  { img: 'affiche-backroom', title: 'BACKROOM', date: '19/06/2026', color: 'blue' },
  { img: 'affiche-anniv', title: 'ANNIV E', date: '19/06/2026', color: 'yellow' },
  { img: 'affiche-montrouge', title: 'MONTROUGE', date: '11/06/2026', color: 'magenta' },
  { img: 'affiche-barbecue', title: 'BARBECUE', date: '13/06/2026', color: 'white' },
]
const hexOf = (c) => (c === 'white' ? '#FFFFFF' : colors[c].hex)

const BACKS = ['tapis-boys', 'rue-market', 'live-stage', 'portrait-flash', 'tapis-solo-1', 'qloud-walk']
const SWATCHES = [...palette, 'white']
const RANDOM_TITLES = ['ROOFTOP', 'AFTER', 'VERNISSAGE', 'CLUB 5C', 'PICNIC', 'RELEASE', 'DJ SET', 'KARAOKE']

const today = () => {
  const d = new Date()
  return [d.getDate(), d.getMonth() + 1, d.getFullYear()].map((n) => String(n).padStart(2, '0')).join('/')
}

/* ───────────── Le deck d'affiches (section épinglée) ───────────── */
function Deck() {
  const root = useRef(null)

  useGSAP(
    () => {
      const cards = gsap.utils.toArray('.deck__card')
      const titles = gsap.utils.toArray('.deck__info')
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(cards, { y: (i) => (i ? innerHeight * 1.1 : 0), rotation: (i) => (i ? gsap.utils.random(-14, 14) : -2) })
        gsap.set(titles, { autoAlpha: (i) => (i ? 0 : 1) })
        const tl = gsap.timeline({
          defaults: { ease: 'power2.inOut', duration: 1 },
          scrollTrigger: {
            trigger: root.current,
            start: 'top top',
            end: () => '+=' + innerHeight * (cards.length - 1) * 0.9,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            snap: { snapTo: 1 / (cards.length - 1), duration: 0.5, ease: 'power2.inOut' },
          },
        })
        cards.forEach((card, i) => {
          if (!i) return
          tl.to(cards[i - 1], { scale: 0.86, rotation: gsap.utils.random(-8, 8), filter: 'brightness(0.55)' }, i - 1)
            .to(card, { y: 0, rotation: gsap.utils.random(-3, 3) }, i - 1)
            .to(titles[i - 1], { autoAlpha: 0, yPercent: -40, duration: 0.4 }, i - 1)
            .fromTo(titles[i], { autoAlpha: 0, yPercent: 40 }, { autoAlpha: 1, yPercent: 0, duration: 0.5 }, i - 0.5)
            .to(root.current, { '--deck': hexOf(POSTERS[i].color) }, i - 1)
        })
      })
    },
    { scope: root }
  )

  return (
    <div className="deck" ref={root} style={{ '--deck': hexOf(POSTERS[0].color) }}>
      <div className="deck__left">
        <p className="eyebrow">(Club 5C — les affiches du compte)</p>
        <div className="deck__infos">
          {POSTERS.map((p, i) => (
            <div className="deck__info" key={p.img}>
              <p className="deck__count">
                {String(i + 1).padStart(2, '0')} / {String(POSTERS.length).padStart(2, '0')}
              </p>
              <h3 className="deck__title" style={{ color: hexOf(p.color) }}>
                {p.title}
              </h3>
              <p className="deck__date">{p.date}</p>
            </div>
          ))}
        </div>
        <p className="deck__rule">
          <span className="hand">la règle :</span> une photo prise sur le vif, un titre, une date, une couleur pure.
        </p>
      </div>
      <div className="deck__stack">
        {POSTERS.map((p) => (
          <figure className="deck__card" key={p.img}>
            <Img name={p.img} sizes="(max-width: 768px) 90vw, 55vw" alt={`Affiche ${p.title}`} />
          </figure>
        ))}
      </div>
      <div className="deck__swatch" aria-hidden="true" />
    </div>
  )
}

/* ───────────── Le générateur d'affiches ───────────── */
function Maker() {
  const canvas = useRef(null)
  const imgs = useRef({})
  const noise = useRef(null)
  const [title, setTitle] = useState('TA SOIREE')
  const [date, setDate] = useState(today)
  const [back, setBack] = useState(BACKS[0])
  const [color, setColor] = useState('green')
  const [fontReady, setFontReady] = useState(0)

  useEffect(() => {
    Promise.allSettled([
      document.fonts.load('800 100px "Akira Expanded"'),
      document.fonts.load('900 100px "Unbounded"'),
    ]).then(() => setFontReady((n) => n + 1))
    // texture de grain
    const n = document.createElement('canvas')
    n.width = n.height = 220
    const c = n.getContext('2d')
    const d = c.createImageData(220, 220)
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v
      d.data[i + 3] = 255
    }
    c.putImageData(d, 0, 0)
    noise.current = n
  }, [])

  const draw = useCallback(() => {
    const cv = canvas.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const W = cv.width
    const H = cv.height
    const img = imgs.current[back]
    ctx.fillStyle = '#0D0D0D'
    ctx.fillRect(0, 0, W, H)
    if (img?.complete && img.naturalWidth) {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight)
      const w = img.naturalWidth * s
      const h = img.naturalHeight * s
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
    }
    // grain
    if (noise.current) {
      ctx.save()
      ctx.globalAlpha = 0.09
      ctx.globalCompositeOperation = 'overlay'
      ctx.fillStyle = ctx.createPattern(noise.current, 'repeat')
      ctx.fillRect(0, 0, W, H)
      ctx.restore()
    }
    // titre + date à la même taille, centrés (la règle de la série)
    const lines = [title.trim() || ' ', date.trim() || ' '].map((t) => t.toUpperCase())
    const family = '"Akira Expanded", "Unbounded", sans-serif'
    ctx.font = `900 100px ${family}`
    const widest = Math.max(...lines.map((l) => ctx.measureText(l).width))
    const size = Math.min(H * 0.17, (100 * W * 0.78) / widest)
    ctx.font = `900 ${size}px ${family}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = hexOf(color)
    ctx.shadowColor = 'rgba(0,0,0,0.25)'
    ctx.shadowBlur = size * 0.15
    const lh = size * 0.98
    lines.forEach((l, i) => ctx.fillText(l, W / 2, H / 2 + (i - 0.5) * lh))
  }, [title, date, back, color, fontReady])

  const drawRef = useRef(draw)
  drawRef.current = draw

  // chargement des images de fond
  useEffect(() => {
    BACKS.forEach((b) => {
      const im = new Image()
      im.onload = () => drawRef.current()
      im.src = mediaUrl(b)
      imgs.current[b] = im
    })
  }, [])

  useEffect(() => {
    draw()
  }, [draw])

  const randomize = () => {
    setTitle(RANDOM_TITLES[Math.floor(Math.random() * RANDOM_TITLES.length)])
    setBack(BACKS[Math.floor(Math.random() * BACKS.length)])
    setColor(SWATCHES[Math.floor(Math.random() * SWATCHES.length)])
  }

  const download = () => {
    canvas.current.toBlob((blob) => {
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = `affiche-${(title || 'soiree').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    }, 'image/png')
  }

  return (
    <div className="maker">
      <div className="maker__head">
        <p className="eyebrow">(Le labo)</p>
        <h3 className="maker__title">
          À ton tour.
          <Scribble type="underline" color="var(--green)" stroke={6} className="maker__ul" />
        </h3>
        <p className="maker__lead">Le système de la série est assez simple pour être utilisé par n’importe qui. Essaie : fabrique ta propre affiche et télécharge-la.</p>
      </div>

      <div className="maker__grid">
        <div className="maker__preview" data-cursor="star">
          <canvas ref={canvas} width={1600} height={1200} aria-label={`Aperçu de l’affiche ${title} ${date}`} />
          <Scribble type="spark" color="var(--yellow)" stroke={8} className="maker__spark" />
        </div>

        <form className="maker__controls" onSubmit={(e) => e.preventDefault()}>
          <label className="field">
            <span>Titre</span>
            <input value={title} maxLength={16} onChange={(e) => setTitle(e.target.value)} />
          </label>
          <label className="field">
            <span>Date</span>
            <input value={date} maxLength={12} onChange={(e) => setDate(e.target.value)} />
          </label>

          <fieldset className="field">
            <legend>Photo</legend>
            <div className="maker__backs">
              {BACKS.map((b) => (
                <button type="button" key={b} className={b === back ? 'is-on' : ''} onClick={() => setBack(b)} aria-label={`Fond ${b}`} aria-pressed={b === back}>
                  <img src={mediaUrl(b, true)} alt="" />
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="field">
            <legend>Couleur</legend>
            <div className="maker__swatches">
              {SWATCHES.map((c) => (
                <button
                  type="button"
                  key={c}
                  className={c === color ? 'is-on' : ''}
                  style={{ background: hexOf(c) }}
                  onClick={() => setColor(c)}
                  aria-label={c === 'white' ? 'Blanc' : colors[c].name}
                  aria-pressed={c === color}
                />
              ))}
            </div>
          </fieldset>

          <div className="maker__actions">
            <button type="button" className="btn btn--ghost" onClick={randomize}>
              Aléatoire
            </button>
            <button type="button" className="btn" onClick={download}>
              Télécharger (.png)
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Lab() {
  const { go } = useApp()
  return (
    <section className="lab" id="labo">
      <Deck />
      <Maker />
      <div className="lab__more">
        <button className="link-big" onClick={() => go({ name: 'project', slug: 'club-5c' })} data-cursor="view">
          Voir le projet Club 5C →
        </button>
      </div>
    </section>
  )
}
