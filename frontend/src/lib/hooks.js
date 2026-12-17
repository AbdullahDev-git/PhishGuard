import { useEffect, useRef, useState } from 'react'
import { api } from './api'

/* Reveal-on-scroll: adds .in when the element enters the viewport. */
export function useReveal(threshold = 0.15) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in')
            io.unobserve(e.target)
          }
        })
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return ref
}

/* Backend health with optional polling. */
export function useHealth(pollMs = 0) {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      try {
        const data = await api.health()
        if (alive) {
          setHealth(data)
          setError(null)
        }
      } catch (e) {
        if (alive) setError(e)
      }
    }
    load()
    const timer = pollMs ? setInterval(load, pollMs) : null
    return () => {
      alive = false
      if (timer) clearInterval(timer)
    }
  }, [pollMs])

  return { health, error }
}

/* Generic async data loader. */
export function useAsync(fn, deps = []) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    setLoading(true)
    fn()
      .then((d) => {
        if (alive) {
          setData(d)
          setError(null)
        }
      })
      .catch((e) => {
        if (alive) setError(e)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return { data, error, loading, setData }
}

export function timeAgo(iso) {
  if (!iso) return '—'
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return iso
  const diff = Math.max(0, Date.now() - then)
  const m = Math.floor(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m}m ago`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

/* ------------------------------------------------------------
   Theme — dark is the default; the choice persists in
   localStorage and is applied to <html data-theme> by the
   anti-flash script in index.html before React boots.
   ------------------------------------------------------------ */

const THEME_KEY = 'phishguard.theme'
const themeListeners = new Set()

function readTheme() {
  const attr = document.documentElement.dataset.theme
  if (attr === 'light' || attr === 'dark') return attr
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* storage unavailable — stay on default */
  }
  return 'dark'
}

let themeState = typeof document === 'undefined' ? 'dark' : readTheme()

function commitTheme(next) {
  if (next !== 'light' && next !== 'dark') return
  themeState = next
  document.documentElement.dataset.theme = next
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', next === 'light' ? '#f6f6f2' : '#111318')
  try {
    localStorage.setItem(THEME_KEY, next)
  } catch {
    /* ignore */
  }
  themeListeners.forEach((fn) => fn(next))
}

export function useTheme() {
  const [theme, setTheme] = useState(themeState)

  useEffect(() => {
    themeListeners.add(setTheme)
    setTheme(themeState)
    return () => themeListeners.delete(setTheme)
  }, [])

  const toggle = () => commitTheme(themeState === 'light' ? 'dark' : 'light')

  return { theme, toggle }
}
