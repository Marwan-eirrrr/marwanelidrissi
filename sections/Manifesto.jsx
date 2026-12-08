import { useRef } from 'react'
import { gsap, SplitText, useGSAP, reducedMotion } from '../lib/gsap'
import { mediaUrl } from '../lib/media'
import Scribble from '../components/Scribble'

const Pill = ({ img, color, pos = '50% 50%' }) => (
  <span className="pill" style={{ '--pc': color }}>
    <img src={mediaUrl(img, true)} alt="" draggable={false} style={{ objectPosition: pos }} />
  </span>
)

export default function Manifesto() {
  const root = useRef(null)

  useGSAP(
    () => {
      if (reducedMotion()) return
      const split = SplitText.create(root.current.querySelectorAll('.manifesto__words'), { type: 'words' })
      const st = { trigger: '.manifesto__text', start: 'top 80%', end: 'bottom 55%', scrub: true }
      gsap.fromTo(split.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: st })
      gsap.fromTo('.pill', { width: 0 }, { width: '1.9em', stagger: 0.2, ease: 'none', scrollTrigger: st })
      gsap.fromTo('.manifesto mark', { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { ...st, start: 'top 50%' } })
    },
    { scope: root }
  )

  return (
    <section className="manifesto" ref={root} aria-label="Manifeste">
      <p className="eyebrow">(Manifeste)</p>
      <h2 className="manifesto__text">
        <span className="manifesto__words">Je donne vie aux idées</span> <Pill img="portrait-blue" color="var(--blue)" pos="50% 62%" />{' '}
        <span className="manifesto__words">en photo, en vidéo</span> <Pill img="live-yellow" color="var(--green)" />{' '}
        <span className="manifesto__words">et en affiches. Mon objectif : transformer chaque projet en une</span>{' '}
        <mark>réalité visuelle</mark> <span className="manifesto__words">harmonieuse</span>{' '}
        <span className="manifesto__hand hand">et</span>{' '}
        <span className="manifesto__last">
          <span className="manifesto__words">inoubliable.</span>
          <Scribble type="circle" color="var(--blue)" stroke={5} className="manifesto__circle" />
        </span>
      </h2>
      <div className="manifesto__foot">
        <p>Création de contenu, photographie, vidéo, direction artistique, design d’affiches.</p>
        <Scribble type="star" color="var(--red)" stroke={6} className="manifesto__star" />
      </div>
    </section>
  )
}
