import { crearLienzo, nuevaTextura } from './texturas'

// Texturas del cuarto, dibujadas con canvas 2D a partir de la imagen de referencia.
// Las que imitan pintura en la pared se dibujan chicas y con "pixelado" para el look retro.

const LAVANDA = '#ede9fe'
const LILA = '#c4b5fd'
const FUENTE_PIXEL = '"Courier New", monospace'

function estrella(ctx: CanvasRenderingContext2D, x: number, y: number, tam: number) {
  ctx.fillRect(x - tam, y, tam * 2 + 1, 1)
  ctx.fillRect(x, y - tam, 1, tam * 2 + 1)
}

// Nube de trazo: tres arcos sobre una base recta.
function nube(ctx: CanvasRenderingContext2D, x: number, y: number, escala: number) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x + 8 * escala, y, 8 * escala, Math.PI, Math.PI * 1.9)
  ctx.arc(x + 20 * escala, y - 4 * escala, 10 * escala, Math.PI * 1.1, Math.PI * 1.95)
  ctx.arc(x + 33 * escala, y, 7 * escala, Math.PI * 1.2, 0)
  ctx.lineTo(x, y)
  ctx.stroke()
}

// Corazón pixelado a partir de una grilla de 0 y 1.
const CORAZON = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000']
function corazonPixel(ctx: CanvasRenderingContext2D, x: number, y: number, celda: number) {
  CORAZON.forEach((fila, f) => {
    ;[...fila].forEach((c, col) => {
      if (c === '1') ctx.fillRect(x + col * celda, y + f * celda, celda, celda)
    })
  })
}

/** Mural sobre el monitor: luna, estrellas, nubes, "PLAY. FOCUS. WIN. REPEAT.", corazón y frase. */
export function crearTexturaMural() {
  const { canvas, ctx } = crearLienzo(312, 210)
  ctx.fillStyle = LAVANDA
  ctx.strokeStyle = LILA
  ctx.lineWidth = 2

  // Luna creciente rellena
  ctx.beginPath()
  ctx.arc(52, 44, 24, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(63, 36, 21, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalCompositeOperation = 'source-over'

  for (const [x, y, t] of [
    [100, 22, 3], [130, 54, 2], [22, 100, 2], [88, 120, 3], [160, 18, 2],
    [290, 30, 2], [250, 180, 3], [16, 180, 2], [140, 150, 2], [300, 120, 2],
  ]) {
    estrella(ctx, x, y, t)
  }

  nube(ctx, 70, 90, 1.3)
  nube(ctx, 18, 150, 1)
  nube(ctx, 50, 200, 0.9)

  ctx.font = `bold 25px ${FUENTE_PIXEL}`
  ctx.textBaseline = 'top'
  ;['PLAY.', 'FOCUS.', 'WIN.', 'REPEAT.'].forEach((palabra, i) => {
    ctx.fillText(palabra, 184, 14 + i * 32)
  })

  corazonPixel(ctx, 140, 100, 4)

  ctx.fillRect(110, 168, 180, 1)
  ctx.font = `bold 10px ${FUENTE_PIXEL}`
  ctx.fillText('one more level.', 186, 174)
  ctx.fillText('one step closer.', 186, 187)

  return nuevaTextura(canvas, true)
}

/** Cuadro oscuro "LEVEL UP" con una flecha hacia arriba. */
export function crearTexturaLevelUp() {
  const { canvas, ctx } = crearLienzo(200, 250)
  ctx.fillStyle = '#120a26'
  ctx.fillRect(0, 0, 200, 250)
  ctx.strokeStyle = '#a78bfa'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 184, 234)

  ctx.fillStyle = '#f0abfc'
  ctx.beginPath()
  ctx.moveTo(100, 30)
  ctx.lineTo(140, 80)
  ctx.lineTo(115, 80)
  ctx.lineTo(115, 115)
  ctx.lineTo(85, 115)
  ctx.lineTo(85, 80)
  ctx.lineTo(60, 80)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = LAVANDA
  ctx.textAlign = 'center'
  ctx.font = `bold 46px ${FUENTE_PIXEL}`
  ctx.fillText('LEVEL', 100, 170)
  ctx.font = `bold 58px ${FUENTE_PIXEL}`
  ctx.fillText('UP', 100, 224)
  return nuevaTextura(canvas, true)
}

/** Silueta de joystick en trazo blanco: el color de neón lo pone el material. */
export function crearTexturaJoystickNeon() {
  const { canvas, ctx } = crearLienzo(256, 180)
  ctx.strokeStyle = '#ffffff'
  ctx.fillStyle = '#ffffff'
  ctx.lineWidth = 7
  ctx.lineJoin = 'round'
  ctx.shadowColor = '#ffffff'
  ctx.shadowBlur = 8

  ctx.beginPath()
  ctx.moveTo(70, 30)
  ctx.lineTo(186, 30)
  ctx.bezierCurveTo(236, 30, 250, 120, 236, 150)
  ctx.bezierCurveTo(222, 176, 190, 160, 170, 126)
  ctx.lineTo(86, 126)
  ctx.bezierCurveTo(66, 160, 34, 176, 20, 150)
  ctx.bezierCurveTo(6, 120, 20, 30, 70, 30)
  ctx.closePath()
  ctx.stroke()

  // Cruceta y botones
  ctx.fillRect(56, 70, 36, 10)
  ctx.fillRect(69, 57, 10, 36)
  for (const [x, y] of [[186, 58], [206, 76], [166, 76], [186, 94]]) {
    ctx.beginPath()
    ctx.arc(x, y, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  return nuevaTextura(canvas)
}

/** Nota adhesiva con texto a mano (en dos líneas). */
export function crearTexturaNota(lineas: string[], fondo: string) {
  const { canvas, ctx } = crearLienzo(96, 96)
  ctx.fillStyle = fondo
  ctx.fillRect(0, 0, 96, 96)
  ctx.fillStyle = 'rgba(0,0,0,0.12)'
  ctx.fillRect(0, 0, 96, 12)
  ctx.fillStyle = '#3b1d6e'
  ctx.textAlign = 'center'
  ctx.font = 'bold 19px "Comic Sans MS", "Segoe Print", cursive'
  lineas.forEach((linea, i) => ctx.fillText(linea, 48, 46 + i * 24))
  return nuevaTextura(canvas)
}

/** Polaroid: marco blanco con una "foto" de cielo violeta, luna o corazón. */
export function crearTexturaPolaroid(tono: number, motivo: 'luna' | 'corazon' | 'estrellas') {
  const { canvas, ctx } = crearLienzo(80, 96)
  ctx.fillStyle = '#f5f3ff'
  ctx.fillRect(0, 0, 80, 96)
  const cielo = ctx.createLinearGradient(0, 6, 0, 74)
  cielo.addColorStop(0, `hsl(${tono} 60% 22%)`)
  cielo.addColorStop(1, `hsl(${tono + 30} 70% 55%)`)
  ctx.fillStyle = cielo
  ctx.fillRect(6, 6, 68, 68)

  ctx.fillStyle = LAVANDA
  if (motivo === 'luna') {
    ctx.beginPath()
    ctx.arc(40, 38, 14, 0, Math.PI * 2)
    ctx.fill()
  } else if (motivo === 'corazon') {
    corazonPixel(ctx, 26, 26, 4)
  } else {
    for (const [x, y] of [[20, 20], [50, 30], [34, 52], [62, 58], [16, 60]]) estrella(ctx, x, y, 3)
  }
  return nuevaTextura(canvas, true)
}

/**
 * Polaroid con la miniatura de un video: la foto se recorta al cuadrado del centro, lleva un
 * botón de play encima y un epígrafe en el borde blanco de abajo. La imagen carga después,
 * así que se redibuja y se avisa a la textura cuando llega.
 */
export function crearTexturaPolaroidVideo(urlImagen: string, epigrafe: string) {
  const { canvas, ctx } = crearLienzo(200, 240)
  const textura = nuevaTextura(canvas)

  function dibujar(imagen?: HTMLImageElement) {
    ctx.fillStyle = '#f5f3ff'
    ctx.fillRect(0, 0, 200, 240)
    ctx.fillStyle = '#1e1033'
    ctx.fillRect(15, 15, 170, 170)
    if (imagen) {
      // Recorte "cover": el lado corto de la imagen ocupa todo el cuadro.
      const lado = Math.min(imagen.width, imagen.height)
      const sx = (imagen.width - lado) / 2
      const sy = (imagen.height - lado) / 2
      ctx.drawImage(imagen, sx, sy, lado, lado, 15, 15, 170, 170)
    }
    // Botón de play en la esquina, para no tapar el título de la miniatura
    ctx.fillStyle = 'rgba(124, 58, 237, 0.9)'
    ctx.beginPath()
    ctx.arc(160, 160, 17, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.moveTo(154, 151)
    ctx.lineTo(154, 169)
    ctx.lineTo(169, 160)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#4c1d95'
    ctx.font = `bold 20px ${FUENTE_PIXEL}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(epigrafe, 100, 212)
    textura.needsUpdate = true
  }

  dibujar()
  const imagen = new Image()
  imagen.onload = () => dibujar(imagen)
  imagen.src = urlImagen
  return textura
}

/** Alfombrita del mouse con "FOCUS >> WIN". */
export function crearTexturaAlfombra() {
  const { canvas, ctx } = crearLienzo(512, 154)
  ctx.fillStyle = '#160d2c'
  ctx.fillRect(0, 0, 512, 154)
  ctx.strokeStyle = '#7c3aed'
  ctx.lineWidth = 4
  ctx.strokeRect(6, 6, 500, 142)
  ctx.fillStyle = LILA
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.font = `bold 34px ${FUENTE_PIXEL}`
  ctx.fillText('FOCUS >> WIN', 490, 140)
  return nuevaTextura(canvas)
}

/** Carita del soporte de los auriculares: ojos grandes, boca chiquita y cachetes. */
export function crearTexturaCarita() {
  const { canvas, ctx } = crearLienzo(64, 64)
  ctx.fillStyle = '#16101f'
  ctx.fillRect(0, 0, 64, 64)
  ctx.fillStyle = '#ffffff'
  for (const x of [22, 42]) {
    ctx.beginPath()
    ctx.ellipse(x, 30, 4, 6, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.fillStyle = '#f9a8d4'
  for (const x of [15, 49]) {
    ctx.beginPath()
    ctx.ellipse(x, 40, 4, 2.5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(32, 40, 3, 0.1 * Math.PI, 0.9 * Math.PI)
  ctx.stroke()
  return nuevaTextura(canvas)
}
