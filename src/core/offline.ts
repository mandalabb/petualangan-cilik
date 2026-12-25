import { useEffect, useState } from 'react'

export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    void navigator.serviceWorker.register('/sw.js').catch(() => {
      console.warn('Akses offline belum siap.')
    })
  }
}
export function useOffline() {
  const [ready, setReady] = useState(false)
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    let active = true
    let watching: ServiceWorkerRegistration | undefined
    let installing: ServiceWorker | null
    const check = () => {
      if (!active) return
      setReady(!!navigator.serviceWorker.controller)
      setWaiting(watching?.waiting ?? null)
    }
    const update = () => {
      installing?.removeEventListener('statechange', check)
      installing = watching?.installing ?? null
      installing?.addEventListener('statechange', check)
      check()
    }
    void navigator.serviceWorker.ready.then((registration) => {
      if (!active) return
      watching = registration
      watching.addEventListener('updatefound', update)
      update()
    })
    navigator.serviceWorker.addEventListener('controllerchange', check)
    return () => {
      active = false
      navigator.serviceWorker.removeEventListener('controllerchange', check)
      watching?.removeEventListener('updatefound', update)
      installing?.removeEventListener('statechange', check)
    }
  }, [])
  return { ready, waiting }
}
export function installUpdate(worker: ServiceWorker) {
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), {
    once: true,
  })
  worker.postMessage({ type: 'SKIP_WAITING' })
}
