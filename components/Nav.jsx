import { useEffect, useRef, useState } from 'react'
import { useApp } from '../App'
import { gsap, useGSAP } from '../lib/gsap'
import { colors, palette, site } from '../data/site'
import { getProject } from '../data/projects'
import Logo, { LOGO_COLORS } from './Logo'

const LINKS = [
  ['travaux', 'Travaux'],
  ['labo', 'Labo'],
  ['apropos', 'À propos'],
  ['contact', 'Contact'],
]

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' })
    const up = () => setT(f.format(new Date()))
    up()
    const id = setInterval(up, 15000)
    return () => clearInterval(id)
  }, [])
  return <span className="nav__clock">{t}</span>
}

export default function Nav() {
  const { go, lenis, ready, route } = useApp()
  const [open, setOpen] = useState(false)
  const [hue, setHue] = useState(0)
  // sur une page projet, le logo prend la couleur du projet
  const logoColor = route.name === 'project' ? colors[getProject(route.slug).color].hex : LOGO_COLORS[hue % LOGO_COLORS.length]
  const root = useRef(null)
  const menu = useRef(null)

  // cache la nav quand on descend, la montre quand on remonte
  useEffect(() => {
    const l = lenis.current
    if (!l) return
    let hidden = false
    const onScroll = ({ scroll, direction }) => {
      const hide = scroll > 200 && direction === 1
      if (hide !== hidden) {
        hidden = hide
        root.current.classList.toggle('is-hidden', hide)
      }
    }
    l.on('scroll', onScroll)
    return () => l.off('scroll', onScroll)
  }, [lenis, ready])

  useGSAP(
    () => {
      if (!ready) return
      gsap.from('.nav__logo', { scale: 0, rotation: -120, duration: 1, ease: 'back.out(1.8)', delay: 0.4 })
      gsap.from('.nav__pill', { yPercent: -160, stagger: 0.06, duration: 1, ease: 'expo.out', delay: 0.5 })
    },
    { scope: root, dependencies: [ready] }
  )

  useGSAP(
    () => {
      if (!open) return
      gsap.from('.menu__link', { yPercent: 110, rotation: 4, stagger: 0.06, duration: 0.9, ease: 'expo.out' })
      gsap.from('.menu__bg', { scaleY: 0, transformOrigin: 'top', duration: 0.7, ease: 'expo.inOut' })
    },
    { scope: menu, dependencies: [open] }
  )

  const nav = (section) => {
    setOpen(false)
    go({ name: 'home', section })
  }

  return (
    <>
      <header className="nav" ref={root}>
        <button
          className="nav__logo flap"
          onClick={() => nav('top')}
          onPointerEnter={() => setHue((h) => h + 1)}
          aria-label="Accueil — MRW"
        >
          <Logo color={logoColor} />
        </button>
        <p className="nav__pill nav__status">
          <i className="dot" /> {site.available} — <Clock />
        </p>
        <nav className="nav__pill nav__links" aria-label="Navigation principale">
          {LINKS.map(([id, label], i) => (
            <button key={id} onClick={() => nav(id)} style={{ '--hc': colors[palette[i]].hex }}>
              {label}
            </button>
          ))}
        </nav>
        <button className="nav__pill nav__burger" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? 'Fermer' : 'Menu'}
        </button>
      </header>

      {open && (
        <div className="menu" ref={menu}>
          <div className="menu__bg" />
          <ul>
            {LINKS.map(([id, label], i) => (
              <li key={id} className="menu__mask">
                <button className="menu__link" onClick={() => nav(id)} style={{ color: colors[palette[i]].hex }}>
                  {label}
                </button>
              </li>
            ))}
          </ul>
          <p className="menu__mail">{site.email}</p>
        </div>
      )}
    </>
  )
}
