import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Draggable } from 'gsap/Draggable'
import { InertiaPlugin } from 'gsap/InertiaPlugin'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin, SplitText, useGSAP)
gsap.defaults({ ease: 'expo.out', duration: 1 })

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = () => window.matchMedia('(hover: none)').matches

export { gsap, ScrollTrigger, Draggable, SplitText, useGSAP }

// outil de debug en développement uniquement
if (import.meta.env.DEV) window.gsap = gsap
