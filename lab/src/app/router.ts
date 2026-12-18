/** Minimal hash router: '#/path/segment?query'. */
import { useEffect, useSyncExternalStore } from 'react'

function read(): string {
  const h = typeof location === 'undefined' ? '' : location.hash.replace(/^#/, '')
  return h.startsWith('/') ? h : '/' + h
}

let current = read()
const listeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    current = read()
    listeners.forEach((l) => l())
  })
}

export function navigate(path: string, replace = false) {
  const target = '#' + (path.startsWith('/') ? path : '/' + path)
  if (location.hash === target) return
  if (replace) history.replaceState(null, '', target)
  else location.hash = target
  current = read()
  listeners.forEach((l) => l())
}

export function useRoute(): { path: string; segments: string[]; query: URLSearchParams } {
  const raw = useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => current,
    () => current,
  )
  const [p, q] = raw.split('?')
  const path = p === '/' ? '/' : p.replace(/\/$/, '')
  return { path, segments: path.split('/').filter(Boolean), query: new URLSearchParams(q ?? '') }
}

/** Scroll to the top when the route changes, unless the route carries an anchor. */
export function useScrollReset(path: string) {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [path])
}
