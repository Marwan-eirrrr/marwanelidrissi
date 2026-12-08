import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, reducedMotion } from './lib/gsap'
import { getProject } from './data/projects'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Nav from './components/Nav'
import Transition from './components/Transition'
import Home from './pages/Home'
import Project from './pages/Project'

const AppCtx = createContext(null)
export const useApp = () => useContext(AppCtx)

const parse = () => {
  const m = window.location.hash.match(/^#\/projet\/([\w-]+)/)
  return m && getProject(m[1]) ? { name: 'project', slug: m[1] } : { name: 'home' }
}
const sameRoute = (a, b) => a.name === b.name && a.slug === b.slug

export default function App() {
  const [route, setRoute] = useState(parse)
  const [ready, setReady] = useState(false)
  const [loaderGone, setLoaderGone] = useState(false)
  const routeRef = useRef(route)
  const lenisRef = useRef(null)
  const transRef = useRef(null)
  const pending = useRef(null)
  const busy = useRef(false)
  const firstRender = useRef(true)

  // Smooth scroll
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const lenis = new Lenis({ lerp: reducedMotion() ? 1 : 0.1, wheelMultiplier: 1 })
    lenisRef.current = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (t) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis.stop()
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
    }
  }, [])

  const scrollToSection = useCallback((id, immediate = false) => {
    const lenis = lenisRef.current
    if (!lenis) return
    if (id === 'top') return lenis.scrollTo(0, { immediate, duration: 1.6 })
    const el = document.getElementById(id)
    if (el) lenis.scrollTo(el, { immediate, duration: 1.6, offset: 0 })
  }, [])

  const go = useCallback(
    async (target, { push = true } = {}) => {
      if (busy.current) return
      if (sameRoute(target, routeRef.current)) {
        if (target.section) scrollToSection(target.section)
        else if (target.name === 'project') scrollToSection('top')
        return
      }
      busy.current = true
      const label = target.name === 'project' ? getProject(target.slug).title : null
      const color = target.name === 'project' ? getProject(target.slug).color : 'magenta'
      lenisRef.current?.stop()
      await transRef.current.cover(label, color)
      if (push) {
        const url = target.name === 'project' ? `#/projet/${target.slug}` : window.location.pathname + window.location.search
        history.pushState(null, '', url)
      }
      pending.current = target.section || 'top'
      routeRef.current = target
      setRoute(target)
    },
    [scrollToSection]
  )

  // Après chaque changement de page : scroll, refresh des triggers, puis on dévoile
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    const lenis = lenisRef.current
    requestAnimationFrame(() => {
      const section = pending.current
      lenis.start()
      if (section && section !== 'top') {
        ScrollTrigger.refresh()
        const el = document.getElementById(section)
        lenis.scrollTo(el || 0, { immediate: true, force: true })
      } else {
        lenis.scrollTo(0, { immediate: true, force: true })
      }
      ScrollTrigger.refresh()
      transRef.current.reveal().then(() => {
        busy.current = false
      })
    })
  }, [route])

  // Retour / avant du navigateur
  useEffect(() => {
    const onPop = () => go(parse(), { push: false })
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [go])

  const onLoaded = useCallback(() => {
    setReady(true)
    lenisRef.current?.start()
    ScrollTrigger.refresh()
  }, [])

  return (
    <AppCtx.Provider value={{ go, route, ready, lenis: lenisRef, scrollToSection }}>
      <div className="grain" aria-hidden="true" />
      <Cursor />
      <Nav />
      <main id="main">
        {route.name === 'project' ? <Project key={route.slug} slug={route.slug} /> : <Home />}
      </main>
      <Transition ref={transRef} />
      {!loaderGone && <Loader onReveal={onLoaded} onFinish={() => setLoaderGone(true)} />}
    </AppCtx.Provider>
  )
}
