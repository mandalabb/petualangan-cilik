import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      injectRegister: false,
      manifest: {
        name: 'Petualangan Cilik',
        short_name: 'Petualangan',
        lang: 'id',
        display: 'standalone',
        start_url: '/',
        background_color: '#fff8de',
        theme_color: '#0b6751',
        icons: [192, 512].map((size) => ({
          src: '/icon-' + size + '.png',
          sizes: size + 'x' + size,
          type: 'image/png',
        })),
      },
      workbox: {
        globPatterns: ['**/*.{html,js,css,webp,png,svg,woff2,mp3,webmanifest}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
  ],
  test: { include: ['src/**/*.test.ts'] },
})
