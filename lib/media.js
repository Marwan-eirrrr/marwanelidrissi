import meta from '../data/media-meta.json'

const base = import.meta.env.BASE_URL
export const mediaUrl = (name, small = false) => `${base}media/${name}${small ? '-sm' : ''}.webp`
export const maskUrl = (name) => `${base}media/${name}-mask.webp`
export const videoUrl = (name) => `${base}media/${name}.mp4`

export const ratio = (name) => {
  const m = meta[name]
  return m ? m.w / m.h : 0.75
}

// largeur réelle des fichiers générés (côté long 2000 / 900)
const fileWidth = (name, long) => {
  const m = meta[name]
  if (!m) return long
  const r = m.w / m.h
  return Math.round(r >= 1 ? Math.min(long, m.w) : Math.min(long, m.h) * r)
}
export const srcSet = (name) => `${mediaUrl(name, true)} ${fileWidth(name, 900)}w, ${mediaUrl(name)} ${fileWidth(name, 2000)}w`
export const dims = (name) => meta[name] || { w: 3, h: 4 }

export const preload = (names, small = true) =>
  Promise.all(
    names.map(
      (n) =>
        new Promise((res) => {
          const img = new Image()
          img.onload = img.onerror = res
          img.src = mediaUrl(n, small)
        })
    )
  )
