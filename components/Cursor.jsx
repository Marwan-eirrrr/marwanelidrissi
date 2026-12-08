import { useEffect, useRef } from 'react'
import { gsap, isTouch } from '../lib/gsap'

const LABELS = { drag: 'Glisser', view: 'Voir', copy: 'Copier', play: 'Play', star: '✶', back: 'Retour' }

export default function Cursor() {
  const ref = useRef(null)
  const label = useRef(null)

  useEffect(() => {
    if (isTouch()) return
    document.documentElement.classList.add('has-cursor')
    const el = ref.current
    gsap.set(el, { xPercent: -50, yPercent: -50 })
    const xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3' })
    let state = ''

    const move = (e) => {
      xTo(e.clientX)
      yTo(e.clientY)
    }
    const over = (e) => {
      const t = e.target.closest('[data-cursor], a, button, input, label, textarea')
      let next = ''
      let text = ''
      if (t) {
        next = t.dataset.cursor || (t.matches('input, textarea') ? 'text' : 'link')
        text = t.dataset.cursorLabel || LABELS[next] || ''
        if (t.dataset.cursorColor) el.style.setProperty('--cc', t.dataset.cursorColor)
        else el.style.removeProperty('--cc')
      }
      if (next !== state) {
        state = next
        el.dataset.state = state
        label.current.textContent = text
      } else if (text && label.current.textContent !== text) label.current.textContent = text
    }
    const leave = () => el.classList.add('is-hidden')
    const enter = () => el.classList.remove('is-hidden')
    const down = () => el.classList.add('is-down')
    const up = () => el.classList.remove('is-down')

    window.addEventListener('pointermove', move)
    window.addEventListener('pointerover', over)
    window.addEventListener('pointerdown', down)
    window.addEventListener('pointerup', up)
    document.addEventListener('pointerleave', leave)
    document.addEventListener('pointerenter', enter)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerover', over)
      window.removeEventListener('pointerdown', down)
      window.removeEventListener('pointerup', up)
      document.removeEventListener('pointerleave', leave)
      document.removeEventListener('pointerenter', enter)
    }
  }, [])

  return (
    <div className="cursor" ref={ref} aria-hidden="true">
      <span className="cursor__label" ref={label} />
    </div>
  )
}
