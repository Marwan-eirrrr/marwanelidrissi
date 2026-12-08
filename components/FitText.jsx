import { useLayoutEffect, useRef } from 'react'

// Ajuste la taille de police pour que le texte remplisse exactement la largeur du parent
export default function FitText({ children, as: Tag = 'span', className = '', max = 2000, ...rest }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const parent = el.parentElement
    let raf = 0
    const fit = () => {
      const cs = getComputedStyle(parent)
      const avail = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      el.style.fontSize = '100px'
      const w = el.scrollWidth
      if (w > 0) el.style.fontSize = Math.min(max, (100 * avail) / w) + 'px'
    }
    fit()
    let lastW = parent.clientWidth
    const ro = new ResizeObserver(() => {
      if (parent.clientWidth === lastW) return
      lastW = parent.clientWidth
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    })
    ro.observe(parent)
    document.fonts?.ready.then(fit)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [children, max])
  return (
    <Tag ref={ref} className={`fit ${className}`} {...rest}>
      {children}
    </Tag>
  )
}
