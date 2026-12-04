// El service worker se registra solo en el build de producción (incluido preview).
export async function registrarPwa(opciones) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return null
  const { registerSW } = await import('virtual:pwa-register')
  return registerSW({ immediate: true, ...opciones })
}
