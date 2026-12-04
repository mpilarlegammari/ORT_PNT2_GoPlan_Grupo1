<script setup>
import { onMounted, onBeforeUnmount, ref, shallowRef } from 'vue'
import { registrarPwa } from '@/services/pwa'

const sinConexion = ref(!navigator.onLine)
const instalada = ref(false)
const instruccionesApple = ref(false)
const instalando = ref(false)
const errorActualizacion = ref('')
const solicitudInstalacion = shallowRef(null)
let registro
let ultimaRevision = 0
const needRefresh = ref(false)
let updateServiceWorker
let actualizacionConfirmada = false
const errorInstalacion = ref('')
const modoAplicacion = window.matchMedia?.('(display-mode: standalone)')

function comprobarInstalacion() {
  instalada.value = !!modoAplicacion?.matches || navigator.standalone === true
  const apple =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  instruccionesApple.value = apple && !instalada.value
}
function actualizarConexion() {
  sinConexion.value = !navigator.onLine
  if (!sinConexion.value) revisarVersion()
}
function ofrecerInstalacion(evento) {
  evento.preventDefault()
  solicitudInstalacion.value = evento
}
function finalizarInstalacion() {
  instalada.value = true
  instruccionesApple.value = false
  solicitudInstalacion.value = null
}
async function instalar() {
  const solicitud = solicitudInstalacion.value
  if (!solicitud || instalando.value) return
  instalando.value = true
  errorInstalacion.value = ''
  try {
    await solicitud.prompt()
    const eleccion = await solicitud.userChoice
    if (eleccion.outcome === 'accepted') finalizarInstalacion()
  } catch {
    errorInstalacion.value =
      'No pudimos iniciar la instalación. Podés intentarlo desde el menú del navegador.'
  } finally {
    solicitudInstalacion.value = null
    instalando.value = false
  }
}
function revisarVersion() {
  if (!navigator.onLine || !registro || Date.now() - ultimaRevision < 60 * 60 * 1000) return
  ultimaRevision = Date.now()
  registro.update().catch(() => {
    /* Se reintenta en una próxima visita o reconexión. */
  })
}
function cambiarControlador() {
  if (actualizacionConfirmada) window.location.reload()
}
async function actualizar() {
  errorActualizacion.value = ''
  try {
    actualizacionConfirmada = true
    if (updateServiceWorker) await updateServiceWorker(true)
  } catch {
    actualizacionConfirmada = false
    errorActualizacion.value = 'No pudimos actualizar. Probá nuevamente cuando tengas conexión.'
  }
}
onMounted(() => {
  comprobarInstalacion()
  registrarPwa({
    // La recarga se decide aquí solo después de pulsar Actualizar.
    onNeedReload() {},
    onNeedRefresh() {
      needRefresh.value = true
    },
    onRegisteredSW(_url, registration) {
      registro = registration
    },
    onRegisterError(error) {
      console.warn('No se pudo preparar la instalación de GoPlan:', error)
    },
  })
    .then((actualizar) => {
      updateServiceWorker = actualizar
    })
    .catch((error) => {
      console.warn('No se pudo preparar la instalación de GoPlan:', error)
    })
  navigator.serviceWorker?.addEventListener('controllerchange', cambiarControlador)
  window.addEventListener('online', actualizarConexion)
  window.addEventListener('offline', actualizarConexion)
  window.addEventListener('beforeinstallprompt', ofrecerInstalacion)
  window.addEventListener('appinstalled', finalizarInstalacion)
  window.addEventListener('focus', revisarVersion)
  modoAplicacion?.addEventListener('change', comprobarInstalacion)
})
onBeforeUnmount(() => {
  navigator.serviceWorker?.removeEventListener('controllerchange', cambiarControlador)
  window.removeEventListener('online', actualizarConexion)
  window.removeEventListener('offline', actualizarConexion)
  window.removeEventListener('beforeinstallprompt', ofrecerInstalacion)
  window.removeEventListener('appinstalled', finalizarInstalacion)
  window.removeEventListener('focus', revisarVersion)
  modoAplicacion?.removeEventListener('change', comprobarInstalacion)
})
</script>

<template>
  <div class="pwa-controles">
    <p v-if="errorInstalacion" class="pwa-aviso" role="alert">{{ errorInstalacion }}</p>
    <div v-if="sinConexion" class="pwa-aviso" role="status">
      <strong>Estás sin conexión.</strong>
      <span
        >Para iniciar sesión, consultar actividades y gestionar reservas necesitás internet.</span
      >
    </div>
    <div v-if="needRefresh" class="pwa-aviso" role="status">
      <strong>Hay una nueva versión de GoPlan.</strong>
      <span>Guardá tus cambios antes de actualizar.</span>
      <div class="pwa-acciones">
        <button type="button" :disabled="sinConexion" @click="actualizar">Actualizar</button>
        <button class="secundario" type="button" @click="needRefresh = false">Más tarde</button>
      </div>
      <p v-if="errorActualizacion" role="alert">{{ errorActualizacion }}</p>
    </div>
    <button
      v-if="solicitudInstalacion && !instalada && !sinConexion"
      class="pwa-instalar"
      type="button"
      :disabled="instalando"
      @click="instalar"
    >
      Instalar GoPlan
    </button>
    <details v-else-if="instruccionesApple" class="pwa-apple">
      <summary>Instalar GoPlan</summary>
      <p>En Safari, tocá Compartir y elegí “Agregar a inicio”. Después confirmá con “Agregar”.</p>
    </details>
  </div>
</template>

<style scoped>
.pwa-controles {
  position: fixed;
  bottom: max(16px, env(safe-area-inset-bottom));
  right: 16px;
  left: 16px;
  z-index: 100;
  display: grid;
  justify-items: end;
  gap: 10px;
  pointer-events: none;
}
.pwa-aviso,
.pwa-apple {
  max-width: 430px;
  padding: 16px;
  border: 1px solid #d6e2dc;
  border-radius: 12px;
  background: #fff;
  color: #173b30;
  box-shadow: 0 4px 20px #0002;
  pointer-events: auto;
}
.pwa-aviso {
  display: grid;
  gap: 8px;
  font-size: 14px;
}
.pwa-aviso strong {
  font-weight: 700;
}
.pwa-acciones {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
button {
  border: 0;
  border-radius: 8px;
  padding: 10px 16px;
  background: #025e47;
  color: #fff;
  font: inherit;
  cursor: pointer;
  pointer-events: auto;
}
button:disabled {
  opacity: 0.6;
  cursor: wait;
}
button:focus-visible,
summary:focus-visible {
  outline: 3px solid #fc7e22;
  outline-offset: 3px;
}
.secundario {
  background: #eef4f0;
  color: #173b30;
}
.pwa-instalar {
  box-shadow: 0 3px 14px #0002;
  font-size: 14px;
}
summary {
  cursor: pointer;
  font-weight: 600;
}
.pwa-apple p {
  font-size: 14px;
  margin-top: 10px;
}
</style>
