import { readFileSync, writeFileSync } from 'node:fs'
import { Resvg } from '@resvg/resvg-js'

// Se reutiliza el logo vectorial existente, con margen seguro para iconos recortados.
const original = readFileSync(new URL('../public/logo.svg', import.meta.url), 'utf8')
  .replace(/<\?xml[^>]*\?>/, '')
  .replace('<svg ', '<svg x="112" y="160" width="800" height="600" ')
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#ffffff"/>${original}</svg>`
for (const [nombre, tamano] of [
  ['pwa-192.png', 192],
  ['pwa-512.png', 512],
  ['pwa-maskable-512.png', 512],
  ['apple-touch-icon.png', 180],
]) {
  const fuente = nombre.includes('maskable')
    ? svg.replace(
        'x="112" y="160" width="800" height="600"',
        'x="192" y="272" width="640" height="480"',
      )
    : svg
  const png = new Resvg(fuente, { fitTo: { mode: 'width', value: tamano } }).render().asPng()
  writeFileSync(new URL(`../public/${nombre}`, import.meta.url), png)
}
