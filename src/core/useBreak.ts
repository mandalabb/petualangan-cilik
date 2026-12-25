import { useEffect, useRef } from 'react'

// Count active play across rounds. Pausing, menus and background tabs cost no time.
export function useBreak(active: boolean, minutes: number, pause: (due: boolean) => void) {
  const elapsed = useRef(0)
  useEffect(() => {
    elapsed.current = 0
  }, [minutes])
  useEffect(() => {
    if (!active) return
    const start = performance.now()
    const onVisibility = () => {
      if (document.hidden) pause(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    const id = minutes
      ? window.setTimeout(() => pause(true), Math.max(0, minutes * 60000 - elapsed.current))
      : undefined
    return () => {
      clearTimeout(id)
      document.removeEventListener('visibilitychange', onVisibility)
      elapsed.current += performance.now() - start
    }
  }, [active, minutes, pause])
  return () => {
    elapsed.current = 0
  }
}
