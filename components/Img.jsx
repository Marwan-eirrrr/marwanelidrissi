import { forwardRef } from 'react'
import { mediaUrl, srcSet, dims } from '../lib/media'

const Img = forwardRef(function Img({ name, alt = '', sizes = '(max-width: 768px) 100vw, 50vw', eager = false, className = '', style, ...rest }, ref) {
  const { w, h } = dims(name)
  return (
    <img
      ref={ref}
      src={mediaUrl(name)}
      srcSet={srcSet(name)}
      sizes={sizes}
      width={w}
      height={h}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={className}
      style={style}
      {...rest}
    />
  )
})
export default Img
