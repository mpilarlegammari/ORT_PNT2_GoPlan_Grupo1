import { VitePWA } from 'vite-plugin-pwa'

export function goPlanPWA() {
  return VitePWA({
    registerType: 'prompt',
    injectRegister: null,
    includeAssets: ['logo.svg', 'favicon.ico', 'apple-touch-icon.png'],
    manifest: {
      id: '/',
      name: 'GoPlan',
      short_name: 'GoPlan',
      description: 'Descubrí actividades, talleres y experiencias para disfrutar.',
      lang: 'es-AR',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      theme_color: '#025e47',
      background_color: '#ffffff',
      icons: [
        { src: '/pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: '/pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    workbox: {
      // Solo archivos estáticos del build. Sin caché de API, usuarios, reservas ni fotos remotas.
      globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      globIgnores: ['**/node_modules/**/*', '**/api/**/*'],
      navigateFallback: '/index.html',
      navigateFallbackDenylist: [/^\/api(?:\/|$)/, /^\/\.netlify(?:\/|$)/],
      runtimeCaching: [],
      cleanupOutdatedCaches: true,
      clientsClaim: true,
      skipWaiting: false,
    },
    devOptions: { enabled: false },
  })
}
