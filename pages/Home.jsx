import Hero from '../sections/Hero'
import Manifesto from '../sections/Manifesto'
import Works from '../sections/Works'
import Silhouettes from '../sections/Silhouettes'
import Lab from '../sections/Lab'
import About from '../sections/About'
import Contact from '../sections/Contact'
import Marquee from '../components/Marquee'

export default function Home() {
  return (
    <>
      <Hero />
      <div className="bands">
        <Marquee items={['Photo', 'Video', 'Direction artistique', 'Affiches', 'Contenu']} bg="var(--yellow)" rotate={-2.5} />
        <Marquee items={['Content creator', 'Paris', 'Portfolio 2026']} bg="var(--blue)" fg="var(--paper)" star="var(--yellow)" rotate={2} reverse duration={34} className="marquee--back" />
      </div>
      <Manifesto />
      <Works />
      <Silhouettes />
      <Lab />
      <About />
      <Contact />
    </>
  )
}
