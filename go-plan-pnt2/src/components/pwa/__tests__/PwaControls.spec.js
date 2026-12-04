import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import PwaControls from '../PwaControls.vue'
import { registrarPwa } from '@/services/pwa'

vi.mock('@/services/pwa', () => ({ registrarPwa: vi.fn() }))
let wrapper
let callbacks
let update
beforeEach(() => {
  update = vi.fn().mockResolvedValue(undefined)
  registrarPwa.mockImplementation(async (options) => {
    callbacks = options
    return update
  })
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
})
afterEach(() => {
  wrapper?.unmount()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('ofrece instalar solo cuando el navegador lo permite y oculta el botón al instalar', async () => {
  wrapper = mount(PwaControls)
  expect(wrapper.find('.pwa-instalar').exists()).toBe(false)
  const evento = new Event('beforeinstallprompt', { cancelable: true })
  evento.prompt = vi.fn().mockResolvedValue(undefined)
  evento.userChoice = Promise.resolve({ outcome: 'accepted' })
  window.dispatchEvent(evento)
  await flushPromises()
  expect(evento.defaultPrevented).toBe(true)
  await wrapper.get('.pwa-instalar').trigger('click')
  await flushPromises()
  expect(evento.prompt).toHaveBeenCalledTimes(1)
  expect(wrapper.find('.pwa-instalar').exists()).toBe(false)
})

it('muestra el aviso offline y lo retira al recuperar la conexión', async () => {
  wrapper = mount(PwaControls)
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false)
  window.dispatchEvent(new Event('offline'))
  await flushPromises()
  expect(wrapper.get('[role="status"]').text()).toContain('sin conexión')
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true)
  window.dispatchEvent(new Event('online'))
  await flushPromises()
  expect(wrapper.find('[role="status"]').exists()).toBe(false)
})

it('solicita confirmación antes de actualizar y permite postergarlo', async () => {
  wrapper = mount(PwaControls)
  await flushPromises()
  callbacks.onNeedRefresh()
  await flushPromises()
  expect(wrapper.text()).toContain('Guardá tus cambios')
  expect(update).not.toHaveBeenCalled()
  await wrapper.get('.pwa-acciones .secundario').trigger('click')
  expect(wrapper.text()).not.toContain('nueva versión')
  callbacks.onNeedRefresh()
  await flushPromises()
  await wrapper.get('.pwa-acciones button').trigger('click')
  expect(update).toHaveBeenCalledWith(true)
})

it('muestra instrucciones de instalación en iPhone sin aplicación instalada', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('iPhone')
  wrapper = mount(PwaControls)
  await flushPromises()
  expect(wrapper.get('details').text()).toContain('Agregar a inicio')
  window.dispatchEvent(new Event('appinstalled'))
  await flushPromises()
  expect(wrapper.find('details').exists()).toBe(false)
})
