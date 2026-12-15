import { CanvasTexture, NearestFilter, SRGBColorSpace } from 'three'

// Texturas dibujadas con el canvas 2D del navegador: no hay archivos de fuentes ni imágenes
// que descargar. Three.js usa el canvas como imagen de un material.

export function crearLienzo(ancho: number, alto: number) {
  const canvas = document.createElement('canvas')
  canvas.width = ancho
  canvas.height = alto
  return { canvas, ctx: canvas.getContext('2d')! }
}

// "pixelado": al agrandarse no se suaviza, cada píxel del canvas se ve como un cuadradito (estética retro).
export function nuevaTextura(canvas: HTMLCanvasElement, pixelado = false): CanvasTexture {
  const textura = new CanvasTexture(canvas)
  textura.colorSpace = SRGBColorSpace
  if (pixelado) {
    textura.magFilter = NearestFilter
    textura.minFilter = NearestFilter
    textura.generateMipmaps = false
  }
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

interface Ventana {
  x: number
  y: number
  encendida: boolean
  color: string
}

const COLORES_VENTANA = ['#f5d0a9', '#fde68a', '#dbeafe', '#93c5fd']
const APAGADA = '#101a36'

function dibujarCielo(ctx: CanvasRenderingContext2D, ancho: number, alto: number) {
  const cielo = ctx.createLinearGradient(0, 0, 0, alto)
  cielo.addColorStop(0, '#0a1430')
  cielo.addColorStop(0.75, '#1e3a7a')
  cielo.addColorStop(1, '#3b6fd0')
  ctx.fillStyle = cielo
  ctx.fillRect(0, 0, ancho, alto)

  ctx.fillStyle = '#e0ecff'
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(Math.random() * ancho, Math.random() * alto * 0.5, 2, 2)
  }
}

// Luna creciente: un círculo claro al que se le "borra" otro círculo corrido. Se dibuja en un
// canvas aparte y después se pega: si se borrara sobre el cielo, quedaría un agujero negro.
function dibujarLuna(ctx: CanvasRenderingContext2D, x: number, y: number, radio: number) {
  const lado = radio * 4
  const luna = crearLienzo(lado, lado)
  const centro = lado / 2
  luna.ctx.fillStyle = '#f0f7ff'
  luna.ctx.beginPath()
  luna.ctx.arc(centro, centro, radio, 0, Math.PI * 2)
  luna.ctx.fill()
  luna.ctx.globalCompositeOperation = 'destination-out'
  luna.ctx.beginPath()
  luna.ctx.arc(centro + radio * 0.45, centro - radio * 0.2, radio * 0.9, 0, Math.PI * 2)
  luna.ctx.fill()
  // El resplandor se aplica al pegarla: así sigue la forma de la medialuna.
  ctx.save()
  ctx.shadowColor = '#bfdbfe'
  ctx.shadowBlur = radio
  ctx.drawImage(luna.canvas, x - centro, y - centro)
  ctx.restore()
}

// Postes de luz con cables que cuelgan entre poste y poste.
function dibujarPostes(ctx: CanvasRenderingContext2D, ancho: number, alto: number) {
  const postes = [ancho * 0.14, ancho * 0.36, ancho * 0.62]
  const base = alto
  const tope = alto * 0.42
  ctx.strokeStyle = '#050a18'
  ctx.lineWidth = 4
  for (const x of postes) {
    ctx.beginPath()
    ctx.moveTo(x, base)
    ctx.lineTo(x, tope)
    ctx.moveTo(x - 22, tope + 12)
    ctx.lineTo(x + 22, tope + 12)
    ctx.stroke()
  }
  ctx.lineWidth = 1.5
  for (const altura of [tope + 12, tope + 30]) {
    for (let i = 0; i < postes.length; i++) {
      const desde = postes[i]
      const hasta = postes[i + 1] ?? ancho + 40
      ctx.beginPath()
      ctx.moveTo(desde, altura)
      ctx.quadraticCurveTo((desde + hasta) / 2, altura + 26, hasta, altura)
      ctx.stroke()
    }
  }
}

// Ciudad nocturna violeta para el monitor. "actualizar" prende y apaga algunas ventanas.
export function crearTexturaCiudad(ancho = 1024, alto = 576) {
  const { canvas, ctx } = crearLienzo(ancho, alto)
  dibujarCielo(ctx, ancho, alto)
  dibujarLuna(ctx, ancho * 0.42, alto * 0.24, 30)

  // Edificios con su grilla de ventanas (más altos hacia la derecha, como en la referencia)
  const ventanas: Ventana[] = []
  let x = ancho * 0.05
  while (x < ancho) {
    const anchoEdificio = 50 + Math.random() * 70
    const altura = alto * (0.15 + Math.random() * 0.2 + (x / ancho) * 0.35)
    ctx.fillStyle = '#0c1530'
    ctx.fillRect(x, alto - altura, anchoEdificio, altura)

    for (let vy = alto - altura + 12; vy < alto - 14; vy += 20) {
      for (let vx = x + 8; vx < x + anchoEdificio - 12; vx += 16) {
        ventanas.push({
          x: vx,
          y: vy,
          encendida: Math.random() < 0.4,
          color: COLORES_VENTANA[Math.floor(Math.random() * COLORES_VENTANA.length)],
        })
      }
    }
    x += anchoEdificio + 6
  }

  function pintar(v: Ventana) {
    ctx.fillStyle = v.encendida ? v.color : APAGADA
    ctx.fillRect(v.x, v.y, 8, 11)
  }
  ventanas.forEach(pintar)
  dibujarPostes(ctx, ancho, alto)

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
