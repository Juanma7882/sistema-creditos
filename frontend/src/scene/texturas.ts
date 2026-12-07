import { CanvasTexture, SRGBColorSpace } from 'three'

// Texturas dibujadas con el canvas 2D del navegador: no hay archivos de fuentes ni imágenes
// que descargar. Three.js usa el canvas como imagen de un material.

function nuevaTextura(canvas: HTMLCanvasElement): CanvasTexture {
  const textura = new CanvasTexture(canvas)
  textura.colorSpace = SRGBColorSpace
  return textura
}

interface OpcionesTexto {
  fuente?: string
  alto?: number // alto de la letra en píxeles del canvas (más alto = más nítido)
  color?: string
}

// Texto blanco con un halo suave. El color final lo da el material, y el bloom hace el resto.
export function crearTexturaTexto(texto: string, opciones: OpcionesTexto = {}) {
  const { fuente = 'bold {alto}px "Trebuchet MS", sans-serif', alto = 128, color = '#ffffff' } = opciones
  const font = fuente.replace('{alto}', String(alto))
  const margen = alto * 0.4

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')!
  ctx.font = font
  canvas.width = Math.ceil(ctx.measureText(texto).width + margen * 2)
  canvas.height = Math.ceil(alto * 1.4 + margen * 2)

  // Cambiar el tamaño del canvas resetea el contexto: hay que volver a configurar la fuente.
  ctx.font = font
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = alto * 0.25
  ctx.fillText(texto, canvas.width / 2, canvas.height / 2)

  return { textura: nuevaTextura(canvas), aspecto: canvas.width / canvas.height }
}

// Círculo difuminado para los copos: sin esto, cada punto se dibuja como un cuadrado.
export function crearTexturaCopo() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const ctx = canvas.getContext('2d')!
  const degradado = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  degradado.addColorStop(0, 'rgba(255,255,255,1)')
  degradado.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = degradado
  ctx.fillRect(0, 0, 32, 32)
  return nuevaTextura(canvas)
}

interface Ventana {
  x: number
  y: number
  encendida: boolean
  color: string
}

const COLORES_VENTANA = ['#fde68a', '#fbcfe8', '#a5f3fc', '#ddd6fe']
const APAGADA = '#1e1538'

// Ciudad nocturna para la pantalla del monitor. "actualizar" prende y apaga algunas ventanas.
export function crearTexturaCiudad(ancho = 1024, alto = 576) {
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  const ctx = canvas.getContext('2d')!

  // Cielo
  const cielo = ctx.createLinearGradient(0, 0, 0, alto)
  cielo.addColorStop(0, '#0b0618')
  cielo.addColorStop(1, '#4c1d95')
  ctx.fillStyle = cielo
  ctx.fillRect(0, 0, ancho, alto)

  // Luna
  ctx.fillStyle = '#f5f3ff'
  ctx.shadowColor = '#c4b5fd'
  ctx.shadowBlur = 40
  ctx.beginPath()
  ctx.arc(ancho * 0.8, alto * 0.2, 38, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0

  // Edificios con su grilla de ventanas
  const ventanas: Ventana[] = []
  let x = 0
  while (x < ancho) {
    const anchoEdificio = 60 + Math.random() * 80
    const altoEdificio = alto * (0.3 + Math.random() * 0.55)
    ctx.fillStyle = '#120a26'
    ctx.fillRect(x, alto - altoEdificio, anchoEdificio, altoEdificio)

    for (let vy = alto - altoEdificio + 14; vy < alto - 16; vy += 22) {
      for (let vx = x + 10; vx < x + anchoEdificio - 14; vx += 18) {
        ventanas.push({
          x: vx,
          y: vy,
          encendida: Math.random() < 0.45,
          color: COLORES_VENTANA[Math.floor(Math.random() * COLORES_VENTANA.length)],
        })
      }
    }
    x += anchoEdificio + 4
  }

  function pintar(v: Ventana) {
    ctx.fillStyle = v.encendida ? v.color : APAGADA
    ctx.fillRect(v.x, v.y, 9, 12)
  }
  ventanas.forEach(pintar)

  const textura = nuevaTextura(canvas)

  // Cambia solo unas pocas ventanas por vez: se ve como una ciudad viva, sin redibujar todo.
  function actualizar() {
    for (let i = 0; i < 6; i++) {
      const v = ventanas[Math.floor(Math.random() * ventanas.length)]
      v.encendida = !v.encendida
      pintar(v)
    }
    textura.needsUpdate = true
  }

  return { textura, actualizar }
}
