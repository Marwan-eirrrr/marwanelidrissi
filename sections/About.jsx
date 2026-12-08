import { useEffect, useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { site } from '../data/site'
import { videoUrl } from '../lib/media'
import FitText from '../components/FitText'
import Scribble from '../components/Scribble'
import Img from '../components/Img'
import { SilPanel } from './Silhouettes'

const CLIPS = [
  { src: 'nyc-day', label: 'Jour', place: 'NEW YORK — FERRY' },
  { src: 'nyc-night', label: 'Nuit', place: 'NEW YORK — SKYLINE' },
]
const tc = (t) => {
  const f = Math.floor((t % 1) * 25)
  const s = Math.floor(t)
  return `00:${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}:${String(f).padStart(2, '0')}`
}
const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

// Lecteur double rendu : VINTAGE (caméscope, scanlines, OSD) / MODERNE (image nette, interface actuelle)
function VHS() {
  const root = useRef(null)
  const video = useRef(null)
  const staticCv = useRef(null)
  const time = useRef(null)
  const bar = useRef(null)
  const clockRef = useRef(null)
  const [ch, setCh] = useState(0)
  const [mode, setMode] = useState('vintage')
  const [playing, setPlaying] = useState(true)

  // lecture uniquement à l'écran
  useEffect(() => {
    const v = video.current
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && playing) v.play().catch(() => {})
      else v.pause()
    })
    io.observe(root.current)
    let raf
    const loop = () => {
      if (time.current) time.current.textContent = tc(v.currentTime)
      if (v.duration) {
        if (bar.current) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`
        if (clockRef.current) clockRef.current.textContent = `${clock(v.currentTime)} / ${clock(v.duration)}`
      }
      raf = requestAnimationFrame(loop)
    }
    loop()
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [playing, ch])

  // neige analogique (changement de chaîne / de mode)
  const snow = (frames = 14) => {
    const cv = staticCv.current
    const ctx = cv.getContext('2d')
    const d = ctx.createImageData(cv.width, cv.height)
    let n = 0
    const paint = () => {
      for (let i = 0; i < d.data.length; i += 4) {
        const v = Math.random() * 255
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v
        d.data[i + 3] = 255
      }
      ctx.putImageData(d, 0, 0)
      if (++n < frames) requestAnimationFrame(paint)
      else gsap.to(cv, { opacity: 0, duration: 0.2 })
    }
    gsap.set(cv, { opacity: 1 })
    paint()
  }

  const switchTo = (i) => {
    if (i === ch) return
    snow()
    setCh(i)
  }

  const switchMode = (m) => {
    if (m === mode) return
    snow(8)
    gsap.fromTo(root.current.querySelector('.vhs__screen'), { skewX: 6, scaleY: 0.96 }, { skewX: 0, scaleY: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    setMode(m)
  }

  const toggle = () => {
    const v = video.current
    if (v.paused) {
      v.play().catch(() => {})
      setPlaying(true)
    } else {
      v.pause()
      setPlaying(false)
    }
  }

  return (
    <div className={`vhs vhs--${mode}`} ref={root}>
      <div className="vhs__screen" onClick={toggle} data-cursor="play" data-cursor-label={playing ? 'Pause' : 'Play'}>
        <video
          ref={video}
          key={CLIPS[ch].src}
          src={videoUrl(CLIPS[ch].src)}
          poster={`${import.meta.env.BASE_URL}media/${CLIPS[ch].src}.jpg`}
          muted
          loop
          playsInline
          autoPlay={playing}
          preload="metadata"
        />
        <canvas ref={staticCv} className="vhs__static" width={160} height={90} />
        <div className="vhs__scan" />
        <div className="vhs__osd">
          <span className="vhs__rec">{playing ? '● REC' : '❚❚ PAUSE'}</span>
          <span className="vhs__ch">CH {String(ch + 1).padStart(2, '0')}</span>
          <span className="vhs__place">{CLIPS[ch].place}</span>
          <span className="vhs__tc" ref={time}>
            00:00:00:00
          </span>
        </div>
        <div className="vhs__hud">
          <span className="vhs__hud-tag">{CLIPS[ch].label} — New York</span>
          <span className="vhs__hud-state">{playing ? 'Lecture' : 'Pause'}</span>
          <div className="vhs__hud-bottom">
            <span className="vhs__hud-clock" ref={clockRef}>
              0:00
            </span>
            <span className="vhs__hud-track">
              <i ref={bar} />
            </span>
          </div>
        </div>
      </div>
      <div className="vhs__controls">
        <div className="vhs__switch" role="group" aria-label="Rendu">
          {['vintage', 'moderne'].map((m) => (
            <button key={m} className={m === mode ? 'is-on' : ''} onClick={() => switchMode(m)} aria-pressed={m === mode}>
              {m}
            </button>
          ))}
        </div>
        {CLIPS.map((c, i) => (
          <button key={c.src} className={i === ch ? 'is-on' : ''} onClick={() => switchTo(i)}>
            CH{i + 1} · {c.label}
          </button>
        ))}
        <button onClick={toggle}>{playing ? 'Pause' : 'Play'}</button>
      </div>
    </div>
  )
}

function Camcorder() {
  const root = useRef(null)
  useGSAP(
    () => {
      gsap.from('.cam__word', {
        yPercent: 110,
        stagger: 0.12,
        duration: 1.2,
        scrollTrigger: { trigger: root.current, start: 'top 80%' },
      })
      gsap.from('.cam__tags li', { scale: 0, rotation: () => gsap.utils.random(-30, 30), stagger: 0.08, duration: 0.7, ease: 'back.out(2.5)', scrollTrigger: { trigger: '.cam__tags', start: 'top 90%' } })
    },
    { scope: root }
  )
  return (
    <div className="cam" ref={root}>
      <div className="cam__head">
        <p className="eyebrow">(Carnet vidéo — New York)</p>
        <h3 className="cam__title">
          <span className="cam__mask">
            <span className="cam__word">TOUCHE</span>
          </span>
          <span className="cam__mask">
            <span className="cam__word cam__word--fill">A TOUT</span>
          </span>
        </h3>
        <div className="cam__side">
          <p className="cam__lead">
            Photo, vidéo, affiche… et même le caméscope. Ces images de New York sortent d’un vrai caméscope : grain, couleurs baveuses et timecode d’origine.
            <strong> Un rendu vintage, un regard d’aujourd’hui.</strong>
          </p>
          <p className="cam__try hand">bascule vintage / moderne ↓</p>
          <ul className="cam__tags">
            <li style={{ background: 'var(--red)' }}>Caméscope</li>
            <li style={{ background: 'var(--yellow)' }}>Vintage</li>
            <li style={{ background: 'var(--green)' }}>Moderne</li>
            <li style={{ background: 'var(--blue)', color: 'var(--paper)' }}>New York</li>
          </ul>
        </div>
      </div>
      <VHS />
    </div>
  )
}

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      gsap.from('.about__title .fit', { yPercent: 100, duration: 1.2, scrollTrigger: { trigger: '.about__title', start: 'top 85%' } })
      gsap.from('.about__bio p', { y: 40, opacity: 0, stagger: 0.12, duration: 1, scrollTrigger: { trigger: '.about__bio', start: 'top 80%' } })
      gsap.from('.about__services li', { x: -30, opacity: 0, stagger: 0.06, duration: 0.8, scrollTrigger: { trigger: '.about__services', start: 'top 85%' } })
      gsap.from('.about__polaroid', {
        y: 120,
        rotation: (i) => (i ? 18 : -18),
        opacity: 0,
        stagger: 0.15,
        duration: 1.4,
        scrollTrigger: { trigger: '.about__photos', start: 'top 80%' },
      })
      gsap.to('.about__polaroid--a', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: root.current, scrub: true } })
      gsap.to('.about__polaroid--b', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: root.current, scrub: true } })
    },
    { scope: root }
  )

  return (
    <section className="about" id="apropos" ref={root}>
      <h2 className="about__title">
        <span className="about__mask">
          <FitText>A PROPOS</FitText>
        </span>
      </h2>

      <div className="about__grid">
        <div className="about__photos">
          <div className="about__polaroid about__polaroid--a">
            <SilPanel img="archive-cars" color="yellow" sizes="(max-width: 768px) 80vw, 30vw" />
            <p className="hand">le tout premier shooting</p>
          </div>
          <div className="about__polaroid about__polaroid--b">
            <Img name="archive-birthday" sizes="(max-width: 768px) 70vw, 24vw" alt="Marwan enfant soufflant ses bougies" />
            <Scribble type="crown" color="var(--yellow)" stroke={7} className="about__crown" />
            <p className="hand">déjà la tête dans les idées</p>
          </div>
          <Scribble type="star" color="var(--magenta)" stroke={6} className="about__star about__star--1" />
          <Scribble type="star" color="var(--green)" stroke={6} className="about__star about__star--2" />
        </div>

        <div className="about__text">
          <p className="eyebrow">(Qui suis-je)</p>
          <div className="about__bio">
            {site.bio.map((p, i) => (
              <p key={i} className={i === 0 ? 'about__lead' : ''}>
                {p}
              </p>
            ))}
          </div>
          <div className="about__services">
            <p className="eyebrow">(Ce que je fais)</p>
            <ul>
              {site.services.map((s, i) => (
                <li key={s}>
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <Camcorder />
    </section>
  )
}
