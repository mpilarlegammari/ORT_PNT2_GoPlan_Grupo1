# go-plan-pnt2

El administrador dispone de `/admin/reservas` para ver titulares, actividades y
estados, y cancelar con confirmación. El menú y el panel de administración enlazan
a esa vista. `/mis-reservas` y el botón Reservar del detalle están reservados al rol
`usuario`; el backend también comprueba los permisos en cada operación.

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

La vista `/perfil` usa `GET /api/auth/me` para consultar la sesión y
`PATCH /api/usuarios/me` para guardar los cambios. Ambas solicitudes usan
la cookie de sesión del mismo origen.

En desarrollo, Perfil y Reservas usan el mismo proxy de Vite que el login.
Configurá el destino y el origen con `API_PROXY_TARGET` y `API_PROXY_ORIGIN`.
Reservas consulta la API por defecto. Para usar datos de demostración en Mis Reservas, configurá `VITE_RESERVAS_API=false` en `.env.local`.
En producción, el servidor que publique Vue debe reenviar `/api` bajo el mismo origen.

Requiere Node.js 22.18 o superior dentro de la rama 22. Para instalar las
dependencias exactamente desde el lockfile:

```sh
npm ci
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
npm run test:unit
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Login de Go Plan

La pantalla `/login` (enlace **Mi cuenta**) permite ingresar con email y contraseña,
consultar la sesión al recargar y cerrarla. Usa los endpoints `/api/auth/login`,
`/api/auth/me` y `/api/auth/logout`. La cookie HttpOnly la administra el navegador;
no se guardan contraseñas ni tokens en localStorage.

Para probar con el backend desplegado:

1. Ejecutar `npm run dev` en esta carpeta y abrir la URL que informa Vite, seguida de `/login`.
2. Ingresar con una cuenta activa de la base del backend remoto.

Las solicitudes `/api` se envían mediante el proxy de Vite a
`https://goplan-tp2.onrender.com`. No hace falta ejecutar el backend local.
El proxy también está disponible con `npm run preview`.

La configuración opcional está en `.env.example`: copiar a `.env.local` para
cambiar `API_PROXY_TARGET` o `API_PROXY_ORIGIN`. Este último debe coincidir con
`APP_ORIGIN` del backend; el servidor remoto actualmente acepta `http://localhost:8080`.
Reiniciar Vite después de modificar estas variables.

La sesión se mantiene con la cookie HttpOnly a través del proxy. La conexión directa
desde el navegador al dominio remoto requiere configurar CORS y las cookies en el
backend. El build estático no incluye el proxy de Vite: Netlify usa el proxy de
`netlify.toml`; otros hostings deben reenviar `/api` al backend bajo el mismo origen
y conservar las cookies.

## Organización basada en las clases

Referencia: [EcoNatura, clase 10](https://github.com/anderson-ort/yatay_pnt_2b_2_cuatrimestre/tree/master/10_clase/ecoNaturaProject/src).

- `services/api.js`: cliente HTTP compartido (usa fetch nativo).
- `services/auth.js`: solicitudes de login, sesión y logout.
- `stores/authStore.js`: estado de usuario, getters y acciones con Pinia, usando Options Store como en clase.
- `composables/useAuth.js`: coordina el servicio y el store; expone loading y error.
- `views/AccesoView.vue`: página compartida con panel de presentación, contenedor y pie. Su RouterView muestra el formulario de la ruta hija.
- `components/auth/LoginForm.vue` y `RegistroForm.vue`: formularios con reactive, v-model y @submit.prevent.
- `components/auth/PasswordField.vue` y `GoogleButton.vue`: controles reutilizables.
- `assets/auth.css`: estilos compartidos, limitados a la página de acceso.

Las rutas /login y /registro usan la misma página; /acceso redirige al login.

El ejemplo de clase usa Axios y Supabase con tokens. Go Plan conserva fetch y su
API propia con cookie HttpOnly; no necesita claves de Supabase, refresh tokens ni
persistir tokens en sessionStorage. Al recargar, recupera el usuario desde `/api/auth/me`.


## Acceso con Google

El botón de `/login` y `/registro` carga Google Identity Services y muestra el botón oficial para elegir cuenta. Usa `GET /api/auth/google/config` (Client ID y nonce) y `POST /api/auth/google` (credential y, si responde 422, nombre y apellido). Actualiza el mismo store y la cookie HttpOnly que el login por credenciales. La credencial permanece en memoria y se descarta al salir del formulario o cancelar. Incluye errores y reintento; un email existente sin vincular muestra el conflicto del backend.

Configurar `GOOGLE_CLIENT_ID` en el backend que recibe el proxy. En Google Cloud, autorizar el origen exacto del navegador (por ejemplo `http://localhost:5173`; agregar el puerto de preview si se usa). No se necesita Client Secret ni configurar un ID en Vue. El backend remoto debe tener desplegados los endpoints de Google.

Para usar el backend local, crear `.env.local` con:

```env
API_PROXY_TARGET=http://localhost:8080
API_PROXY_ORIGIN=http://localhost:8080
```

Reiniciar Vite. Este proxy aplica solo a desarrollo y preview local; en producción
se usa el proxy de Netlify descrito más abajo. La configuración OAuth y el acceso
real se verifican con una cuenta de Google en el navegador.

## Despliegue en producción (Netlify)

El repositorio incluye `netlify.toml` en la raíz. Al vincular el repositorio con
Netlify, la configuración define `go-plan-pnt2` como directorio base, ejecuta
`npm run build`, publica `dist`, configura el proxy `/api` al backend actual de
Render y agrega el fallback requerido por Vue Router. No agregues credenciales
del backend ni de Google al frontend o a variables `VITE_*`.

Antes de habilitar el sitio:

1. Reemplazá en `netlify.toml` `https://goplan-tp2.onrender.com` si el backend
   de producción tiene otra URL.
2. Después de crear el sitio, configurá `APP_ORIGIN` en el backend con el origen
   público exacto del frontend, por ejemplo `https://<sitio>.netlify.app` (o tu
   dominio personalizado). El proxy de Netlify mantiene `/api` bajo el dominio
   del frontend, así que el navegador no requiere CORS para estas solicitudes.
3. En Google Cloud, autorizá ese mismo origen para Google Identity Services.
   Conservá `GOOGLE_CLIENT_ID` y cualquier secreto únicamente en el backend.
4. En el backend, usá una cookie de sesión host-only (sin `Domain`), con
   `HttpOnly`, `Secure` y `SameSite=Lax`. Devolvé `Cache-Control: no-store` en
   respuestas de sesión, perfil y reservas para evitar cachear datos privados.
5. Verificá en producción el registro/login, la persistencia de sesión al
   recargar, logout, perfil y reservas.
6. Si usás deploy previews de Netlify, recordá que el proxy definido aquí apunta
   al mismo backend. No pruebes operaciones que alteren datos reales desde una
   preview; configurá un backend de staging antes de usarlas para QA.

El `.env` y `.env.local` se usan solo para desarrollo con Vite; no configuran el
proxy de producción. `npm run check` ejecuta lint, pruebas unitarias y build.
GitHub Actions también audita las dependencias de producción en cambios a
`main` y pull requests.

## Formulario de actividades

Crear y editar actividades usan `components/actividades/ActividadFormulario.vue`.
La edición precarga provincia, ciudad e imagen actual. Se puede adjuntar JPEG, PNG
o WebP de hasta 5 MB; sin un archivo nuevo se conserva la imagen existente.
Con foto nueva, PUT /api/actividades/:id envía multipart con los campos `actividad`
(JSON) e `imagen`. Sin foto, mantiene el envío JSON. El backend debe tener desplegada
la recepción multipart en PUT; el cambio de frontend por sí solo no habilita esa carga.

La ubicación se elige en cascada: país → provincia/estado → ciudad. Los tres
listados se consultan en `/api/ubicaciones` del backend configurado (Render por
defecto). Cambiar el país limpia provincia y ciudad; cambiar la provincia limpia
la ciudad. Al editar se conserva y precarga la ubicación existente, y se envían
los códigos y nombres de la nueva selección. Las consultas incluyen carga,
reintento y protección frente a respuestas tardías de otra selección.

## GoPlan como PWA

La versión compilada incluye `manifest.webmanifest`, iconos PNG y `sw.js`.
En navegadores compatibles aparece **Instalar GoPlan** cuando el navegador ofrece
la instalación. En iPhone/iPad se muestran las instrucciones de Safari: Compartir
→ Agregar a inicio. El botón se oculta si la aplicación ya está instalada.

El service worker almacena únicamente archivos estáticos del build. Nunca guarda
respuestas de `/api`, sesiones, reservas ni fotos remotas. Después de una primera
visita con conexión se puede abrir la interfaz sin internet; un aviso explica que
iniciar sesión y operar con el backend requiere conexión. Las rutas protegidas
mantienen la validación de sesión. No hay sincronización ni reservas offline.

Las actualizaciones se anuncian con **Actualizar / Más tarde**. La aplicación no
recarga un formulario hasta que el usuario confirma Actualizar. El registro del
service worker está deshabilitado en `npm run dev`; probarlo con build y preview.

### Publicar en Netlify

1. Subir los cambios del frontend, incluyendo `package-lock.json`, `netlify.toml`
   y los iconos de `public/`.
2. La base debe ser la carpeta del frontend que contiene `package.json` y
   `netlify.toml` (por ejemplo `go-plan-pnt2`; si ya es la raíz del repo, dejar vacía).
3. Comando de build: `npm run build`. Carpeta a publicar: `dist`. Node 22 está
   configurado en `netlify.toml`. Instalar también las devDependencies del build;
   no usar `npm ci --omit=dev`.
4. El archivo configura primero el proxy `/api/*` hacia Render y después el
   fallback de Vue Router. No colocar otro fallback `/*` antes del proxy.
   Configura también el tipo del manifiesto y evita cachear el service worker.
5. Usar el dominio HTTPS de producción `https://goplanort.netlify.app`.
   En Render, mantener `APP_ORIGIN=https://goplanort.netlify.app`. Las variables
   `API_PROXY_TARGET` y `API_PROXY_ORIGIN` solo configuran el proxy local de Vite;
   el proxy publicado lo define `netlify.toml`. No subir secretos al frontend.
6. Volver a desplegar. Si se mantiene el mismo dominio, no hacen falta cambios
   de OAuth por convertir la web en PWA. Si cambia el dominio, actualizar el
   origen autorizado en Google Cloud y APP_ORIGIN en Render.

Verificación posterior: abrir `/manifest.webmanifest` (JSON) y `/sw.js`
(JavaScript), instalar en un dispositivo, iniciar sesión por contraseña y Google,
cerrar sesión, recargar una ruta interna y probar el aviso al perder conexión.
La confirmación real de Google y la instalación en un teléfono se prueban en el
dominio publicado. El backend de Render debe seguir disponible para las operaciones.

### Pruebas locales de la PWA

- `npm run icons:pwa`: regenera los iconos a partir del logo SVG existente.
- `npm run check`: lint, pruebas unitarias y build.
- `npm run build` y `npm run preview`: prueba manual en localhost.
- `npm run test:pwa`: compila y ejecuta pruebas de navegador en Edge instalado.
  El servidor de esas pruebas usa exclusivamente respuestas ficticias locales,
  sin contactar Render ni guardar datos reales. Comprueba requisitos de instalación,
  navegación offline, exclusión de la API de la caché y actualización confirmada.

Las pruebas usan un contexto privado de navegador y no instalan la aplicación
realmente en el sistema; la instalación final se confirma desde el dominio HTTPS.
