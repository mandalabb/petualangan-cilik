export function registerOffline() {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      console.warn('Akses offline belum siap.')
    })
  }
}
