import { test, expect } from '@playwright/test'

async function abrirPwa(page) {
  await page.goto('/login')
  await expect(page.locator('#login-email')).toBeVisible()
  await page.evaluate(() => navigator.serviceWorker.ready)
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
}

test('manifiesto instalable, interfaz offline y API fuera de caché', async ({ page, context }) => {
  await abrirPwa(page)
  const manifiesto = await (await context.request.get('/manifest.webmanifest')).json()
  expect(manifiesto.display).toBe('standalone')
  expect(manifiesto.icons.map((icono) => icono.sizes)).toContain('512x512')
  const cdp = await context.newCDPSession(page)
  await cdp.send('Page.enable')
  const instalabilidad = await cdp.send('Page.getInstallabilityErrors')
  // Playwright usa contextos privados: no se instala allí, pero sí se validan los demás requisitos.
  expect(
    instalabilidad.installabilityErrors.filter((error) => error.errorId !== 'in-incognito'),
  ).toEqual([])
  expect(await page.evaluate(async () => (await fetch('/api/private-check')).json())).toEqual({
    private: 'test-only',
  })
  const urls = await page.evaluate(async () => {
    const listas = await Promise.all(
      (await caches.keys()).map(async (clave) =>
        (await (await caches.open(clave)).keys()).map((r) => r.url),
      ),
    )
    return listas.flat()
  })
  expect(urls.some((url) => new URL(url).pathname === '/index.html')).toBe(true)
  expect(urls.some((url) => new URL(url).pathname.startsWith('/api/'))).toBe(false)
  // La emulación de red de Edge no siempre cambia el indicador de conexión del sistema.
  // Se simulan ambos: red caída real y navigator.onLine=false al recargar.
  await context.addInitScript(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false })
  })
  await context.setOffline(true)
  await page.reload({ waitUntil: 'domcontentloaded' })
  await expect(page.getByText('Estás sin conexión.', { exact: true })).toBeVisible()
  await expect(page.locator('#login-email')).toBeVisible()
  expect(
    await page.evaluate(async () => {
      try {
        await fetch('/api/private-check')
        return 'respondio'
      } catch {
        return 'sin-red'
      }
    }),
  ).toBe('sin-red')
  await page.goto('/admin/actividades/nueva', { waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/\/login$/)
  await expect(page.getByText('Estás sin conexión.', { exact: true })).toBeVisible()
  await context.setOffline(false)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true })
    window.dispatchEvent(new Event('online'))
  })
  await expect(page.getByText('Estás sin conexión.', { exact: true })).not.toBeVisible()
})

test('avisa una nueva versión sin perder el formulario hasta confirmar', async ({
  page,
  context,
}) => {
  await abrirPwa(page)
  await page.locator('#login-email').fill('sinGuardar@example.com')
  await context.request.post('/__pwa-test/release')
  await page.evaluate(async () => {
    const registro = await navigator.serviceWorker.ready
    await registro.update()
  })
  await expect(page.getByText('Hay una nueva versión de GoPlan.')).toBeVisible()
  await expect(page.locator('#login-email')).toHaveValue('sinGuardar@example.com')
  await Promise.all([
    page.waitForEvent('load'),
    page.getByRole('button', { name: 'Actualizar', exact: true }).click(),
  ])
  await expect(page.locator('#login-email')).toBeVisible()
  await expect(page.getByText('Hay una nueva versión de GoPlan.')).not.toBeVisible()
})
