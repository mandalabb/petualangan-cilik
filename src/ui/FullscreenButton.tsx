import { useEffect, useState } from 'react'
import { Maximize, Minimize } from 'lucide-react'

export function FullscreenButton({ notice }: { notice: (message: string) => void }) {
  const [fullscreen, setFullscreen] = useState(() => Boolean(document.fullscreenElement))
  const [focusMode, setFocusMode] = useState(false)

  useEffect(() => {
    const sync = () => {
      const active = Boolean(document.fullscreenElement)
      setFullscreen(active)
      if (active) setFocusMode(false)
    }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    if (focusMode) document.documentElement.dataset.focusMode = 'true'
    const escape = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {})
      } else if (focusMode) {
        setFocusMode(false)
      }
    }
    document.addEventListener('keydown', escape)
    return () => {
      delete document.documentElement.dataset.focusMode
      document.removeEventListener('keydown', escape)
    }
  }, [focusMode])

  async function toggle() {
    if (focusMode) {
      setFocusMode(false)
      return
    }
    if (document.fullscreenElement) {
      try {
        await document.exitFullscreen()
      } catch {
        notice('Layar penuh belum bisa ditutup lewat tombol. Coba tombol Escape.')
      }
      return
    }
    if (document.fullscreenEnabled && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen()
        return
      } catch {
        // Some mobile browsers and embedded previews reject native fullscreen.
      }
    }
    setFocusMode(true)
    notice('Mode fokus aktif. Bilah browser tetap terlihat jika layar penuh tidak didukung.')
  }

  const active = fullscreen || focusMode
  const label = focusMode ? 'Keluar mode fokus' : fullscreen ? 'Keluar layar penuh' : 'Layar penuh'
  return (
    <button aria-label={label} title={label} aria-pressed={active} onClick={toggle}>
      {active ? <Minimize /> : <Maximize />}
    </button>
  )
}
