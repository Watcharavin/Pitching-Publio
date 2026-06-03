import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'

// asset path that works in dev ('/') and build ('./')
export const asset = (p) => import.meta.env.BASE_URL + p

export const fmt = (n) => Math.round(n).toLocaleString('en-US')

/* ---- inline SVG icon set (Lucide-style) ---- */
const PATHS = {
  check: <path d="M20 6L9 17l-5-5" />,
  x: <path d="M18 6L6 18M6 6l12 12" />,
  dna: <path d="M4 3c0 6 16 6 16 14M20 3C20 9 4 9 4 17M5.5 8h13M5.5 16h13M7 5.5h10M7 18.5h10" />,
  camera: <><path d="M3 8a2 2 0 0 1 2-2h2l1.5-2h7L19 6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" /><circle cx="12" cy="12.5" r="3.5" /></>,
  shield: <><path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3Z" /><path d="M9 12l2 2 4-4" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  alert: <><path d="M12 4l9 16H3L12 4Z" /><path d="M12 10v4M12 17.5v.01" /></>,
  sparkle: <path d="M12 3l2 5.5L19.5 11 14 13l-2 5.5L10 13 4.5 11 10 8.5 12 3Z" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8Z" />,
  layers: <path d="M12 3l9 5-9 5-9-5 9-5ZM3 13l9 5 9-5M3 17l9 5 9-5" />,
  send: <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7Z" />,
  eyeOff: <path d="M9.9 4.24A9.1 9.1 0 0 1 12 4c5 0 9 4.5 9 8 0 1-.4 2-1.1 3M6.6 6.6C4 8 2 10.5 2 12c0 3.5 4 8 9 8 1.6 0 3-.4 4.2-1M3 3l18 18M9.9 9.9a3 3 0 0 0 4.2 4.2" />,
}
export function Icon({ name, size = '1em', style, ...rest }) {
  return (
    <svg className="ico" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={style} {...rest}>
      {PATHS[name]}
    </svg>
  )
}

/* ---- count-up that fires when `active` becomes true ---- */
export function useCountUp(target, active, { dur = 1300, decimals = 0 } = {}) {
  const reduce = useReducedMotion()
  const [v, setV] = useState(active ? target : 0)
  const raf = useRef(0)
  useEffect(() => {
    if (!active) return
    if (reduce) { setV(target); return }
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1)
      const e = 1 - Math.pow(1 - p, 3)
      setV(target * e)
      if (p < 1) raf.current = requestAnimationFrame(tick)
      else setV(target)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [active, target, dur, reduce])
  return decimals ? v.toFixed(decimals) : fmt(v)
}

export function Stat({ value, suffix, unit, label, prefix, color, active, decimals }) {
  const v = useCountUp(value, active, { decimals })
  return (
    <div className="stat">
      <span className={'n tnum ' + (color || '')}>{prefix}{v}{suffix}<span className="u">{unit}</span></span>
      <span className="l">{label}</span>
    </div>
  )
}

/* ---- staggered reveal variants ---- */
export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.085, delayChildren: 0.1 } },
}
export const rise = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
}
export const riseSm = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
}
