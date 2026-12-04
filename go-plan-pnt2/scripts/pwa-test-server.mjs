import { Buffer } from 'node:buffer'
// Servidor exclusivo de pruebas: sirve el build y simula una nueva publicación.
// No se comunica con Render ni usa credenciales reales.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, sep, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../dist/', import.meta.url))
let version = 0
const tipos = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
}
createServer(async (req, res) => {
  const ruta = new URL(req.url, 'http://127.0.0.1:4175').pathname
  res.setHeader('Cache-Control', 'no-store')
  if (ruta === '/__pwa-test/release' && req.method === 'POST') {
    version++
    res.end('ok')
    return
  }
  if (ruta.startsWith('/api/')) {
    res.setHeader('Content-Type', 'application/json')
    res.statusCode = ruta === '/api/private-check' ? 200 : 401
    res.end(
      JSON.stringify(
        ruta === '/api/private-check' ? { private: 'test-only' } : { error: 'Sin sesión' },
      ),
    )
    return
  }
  try {
    let archivo = resolve(root, `.${decodeURIComponent(ruta)}`)
    if (archivo !== resolve(root) && !archivo.startsWith(resolve(root) + sep)) {
      res.writeHead(403)
      res.end()
      return
    }
    if (!(await stat(archivo).catch(() => null))?.isFile()) archivo = resolve(root, 'index.html')
    const contenido = await readFile(archivo)
    res.setHeader('Content-Type', tipos[extname(archivo)] || 'application/octet-stream')
    if (ruta === '/sw.js') {
      res.setHeader('Service-Worker-Allowed', '/')
      res.end(Buffer.concat([contenido, Buffer.from(`\n// test-release-${version}\n`)]))
    } else res.end(contenido)
  } catch {
    res.writeHead(500)
    res.end('Error de prueba')
  }
}).listen(4175, '127.0.0.1')
