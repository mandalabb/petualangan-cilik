import { regions, type Region } from './worlds'
import { defaultMix, type Mix } from './audio'
import { migrate, type Progress } from './progress'

// Read, update and validate in a single transaction, even when two tabs are open.
export function progressStore(change?: (current?: Progress) => Progress) {
  return new Promise<Progress | undefined>((resolve, reject) => {
    const request = indexedDB.open('petualangan-cilik', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('profiles')
    request.onerror = () => reject(request.error)
    let blocked = false
    request.onblocked = () => {
      blocked = true
      reject(Error('Tutup tab lainnya.'))
    }
    request.onsuccess = () => {
      const db = request.result
      if (blocked) {
        db.close()
        return
      }
      let tx: IDBTransaction
      try {
        tx = db.transaction('profiles', change ? 'readwrite' : 'readonly')
      } catch (error) {
        reject(error)
        return
      } finally {
        db.close()
      }
      const store = tx.objectStore('profiles')
      const read = store.get('child')
      let result: Progress | undefined
      read.onsuccess = () => {
        try {
          result = read.result === undefined ? undefined : migrate(read.result)
          if (change) {
            result = migrate(change(result))
            store.put(result, 'child')
          }
        } catch (error) {
          tx.abort()
          reject(error)
        }
      }
      tx.onabort = () => reject(tx.error)
      tx.oncomplete = () => resolve(result)
    }
  })
}

export const limits = [0, 5, 10, 15, 20, 30]
export const graphicsModes = {
  lite: 'Lite',
  balanced: 'Seimbang',
  high: 'Kualitas Tinggi',
} as const
export type GraphicsMode = keyof typeof graphicsModes
export type Preferences = Mix & {
  graphics: GraphicsMode
  reduced: boolean
  minutes: number
  daily: number
  disabled: Region[]
  pin: string
}
export function preferences(): Preferences {
  const defaults: Preferences = {
    ...defaultMix,
    graphics: 'balanced',
    reduced: false,
    minutes: 15,
    daily: 0,
    disabled: [],
    pin: '',
  }
  try {
    const value = JSON.parse(localStorage.getItem('pc-settings') ?? '{}')
    const volume = (key: 'master' | 'music' | 'effects' | 'voice') =>
      typeof value[key] === 'number' && value[key] >= 0 && value[key] <= 1
        ? value[key]
        : defaults[key]
    return {
      master: volume('master'),
      music: volume('music'),
      effects: volume('effects'),
      voice: volume('voice'),
      graphics:
        typeof value.graphics === 'string' && Object.hasOwn(graphicsModes, value.graphics)
          ? (value.graphics as GraphicsMode)
          : defaults.graphics,
      daily: [0, 15, 30, 45, 60].includes(value.daily) ? value.daily : 0,
      disabled: Array.isArray(value.disabled)
        ? regions.filter((id) => value.disabled.includes(id))
        : [],
      pin: typeof value.pin === 'string' && /^\d{4}$/.test(value.pin) ? value.pin : '',
      sound: value.sound !== false,
      reduced: value.reduced === true,
      minutes: limits.includes(value.minutes) ? value.minutes : defaults.minutes,
    }
  } catch {
    return defaults
  }
}
export function savePreferences(prefs: Preferences) {
  try {
    localStorage.setItem('pc-settings', JSON.stringify(prefs))
    return true
  } catch {
    return false
  }
}
export function downloadBackup(data: Progress) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = 'petualangan-cilik-' + new Date().toISOString().slice(0, 10) + '.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
