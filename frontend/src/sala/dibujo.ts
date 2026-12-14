import { miradaDe, type Interactuable } from './interaccion'
import { CUADROS_JUGADOR, TAMANO_TILE as T, TILES_POR_FILA_ATLAS, type Mapa, type Objeto, type Persona, type Rect } from './mapa'
import type { Direccion, Jugador } from './movimiento'

// Lo que se ve de la sala a la vez, en tiles. La resolución lógica es 384 × 216 px (16:9): entra casi todo el salón.
export const VISTA_ANCHO = 24
export const VISTA_ALTO = 13.5
export const ANCHO_LOGICO = VISTA_ANCHO * T
export const ALTO_LOGICO = VISTA_ALTO * T

export interface Camara {
  x: number
  y: number
}

function limitar(valor: number, minimo: number, maximo: number) {
  return Math.min(Math.max(valor, minimo), maximo)
}

// En un eje: si la habitación entra entera, queda centrada (con negro a los costados);
// si no, la cámara sigue al personaje sin mostrar nada de afuera.
function ejeCamara(centro: number, tamanoMapa: number, tamanoVista: number): number {
  if (tamanoMapa <= tamanoVista) return (tamanoMapa - tamanoVista) / 2
  return limitar(centro - tamanoVista / 2, 0, tamanoMapa - tamanoVista)
}

/** Dónde está la cámara, en tiles. Redondeada al píxel para que no tiemble. */
export function calcularCamara(jugador: Jugador, mapa: Mapa): Camara {
  const x = ejeCamara(jugador.x, mapa.ancho, VISTA_ANCHO)
  const y = ejeCamara(jugador.y - 0.5, mapa.alto, VISTA_ALTO)
  return { x: Math.round(x * T) / T, y: Math.round(y * T) / T }
}

function tile(ctx: CanvasRenderingContext2D, atlas: CanvasImageSource, indice: number, x: number, y: number) {
  const sx = (indice % TILES_POR_FILA_ATLAS) * T
  const sy = Math.floor(indice / TILES_POR_FILA_ATLAS) * T
  ctx.drawImage(atlas, sx, sy, T, T, Math.round(x * T), Math.round(y * T), T, T)
}

// Un tile con la vista de costado: si mira a la izquierda, se espeja (los cuadros miran a la derecha).
function tileMirando(
  ctx: CanvasRenderingContext2D,
  atlas: CanvasImageSource,
  indice: number,
  x: number, // en píxeles
  y: number,
  direccion: Direccion,
) {
  if (direccion === 'izquierda') {
    ctx.save()
    ctx.translate(x + T, y)
    ctx.scale(-1, 1)
    tile(ctx, atlas, indice, 0, 0)
    ctx.restore()
  } else {
    tile(ctx, atlas, indice, x / T, y / T)
  }
}

function sombra(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)'
  ctx.beginPath()
  ctx.ellipse(x, y - 1, 5, 2, 0, 0, Math.PI * 2)
  ctx.fill()
}

function dibujarPersona(ctx: CanvasRenderingContext2D, atlas: CanvasImageSource, persona: Persona, mira: Direccion) {
  const indice =
    mira === 'abajo' ? persona.vistas.frente : mira === 'arriba' ? persona.vistas.espalda : persona.vistas.lado
  sombra(ctx, (persona.x + 0.5) * T, (persona.y + 1) * T)
  tileMirando(ctx, atlas, indice, persona.x * T, persona.y * T, mira)
}

function dibujarJugador(ctx: CanvasRenderingContext2D, atlas: CanvasImageSource, jugador: Jugador) {
  sombra(ctx, jugador.x * T, jugador.y * T)

  // Caminata: parado → paso → parado → otro paso. Quieto, el cuadro de parado.
  const fila = jugador.direccion === 'abajo' ? 'abajo' : jugador.direccion === 'arriba' ? 'arriba' : 'lado'
  const secuencia = [1, 0, 2, 0]
  const cuadro = jugador.caminando ? secuencia[Math.floor(jugador.tiempoCaminando / 0.13) % secuencia.length] : 0
  const indice = CUADROS_JUGADOR[fila][cuadro]
  const x = Math.round(jugador.x * T - T / 2)
  const y = Math.round(jugador.y * T - T)
  tileMirando(ctx, atlas, indice, x, y, jugador.direccion)
}

// "!" que flota sobre un mueble (la mesa, el escritorio) para indicar dónde ir.
function dibujarIndicador(ctx: CanvasRenderingContext2D, zona: Rect, tiempo: number) {
  const x = Math.round((zona.x + zona.ancho / 2) * T)
  const y = Math.round(zona.y * T - 14 + Math.sin(tiempo * 4) * 2)
  ctx.fillStyle = '#facc15'
  ctx.strokeStyle = '#3b2f1e'
  ctx.lineWidth = 1
  ctx.fillRect(x - 3, y - 7, 6, 10)
  ctx.strokeRect(x - 3.5, y - 7.5, 7, 11)
  ctx.fillStyle = '#3b2f1e'
  ctx.fillRect(x - 1, y - 5, 2, 4)
  ctx.fillRect(x - 1, y, 2, 2)
}

// Flecha grande que rebota sobre una zona (la puerta de la gerencia) para guiar al personaje.
function dibujarFlecha(ctx: CanvasRenderingContext2D, zona: Rect, tiempo: number) {
  const x = Math.round((zona.x + zona.ancho / 2) * T)
  const punta = Math.round(zona.y * T + 2 + Math.abs(Math.sin(tiempo * 5)) * 5)
  // Silueta apuntando hacia abajo: asta de 6 px y punta de 14 px; con margen, el borde oscuro.
  const forma = (margen: number) => {
    ctx.beginPath()
    ctx.moveTo(x - 3 - margen, punta - 16 - margen)
    ctx.lineTo(x + 3 + margen, punta - 16 - margen)
    ctx.lineTo(x + 3 + margen, punta - 8)
    ctx.lineTo(x + 7 + margen * 2, punta - 8)
    ctx.lineTo(x, punta + margen * 2)
    ctx.lineTo(x - 7 - margen * 2, punta - 8)
    ctx.lineTo(x - 3 - margen, punta - 8)
    ctx.closePath()
    ctx.fill()
  }
  ctx.fillStyle = '#3b2f1e'
  forma(1)
  ctx.fillStyle = '#facc15'
  forma(0)
}

// Marco que titila alrededor del mueble cuando el personaje lo puede usar.
function dibujarResaltado(ctx: CanvasRenderingContext2D, zona: Rect, tiempo: number) {
  ctx.strokeStyle = `rgba(255, 255, 255, ${0.55 + Math.sin(tiempo * 6) * 0.35})`
  ctx.lineWidth = 1
  ctx.strokeRect(zona.x * T - 1.5, zona.y * T - 1.5, zona.ancho * T + 3, zona.alto * T + 3)
}

export interface Cuadro {
  mapa: Mapa
  jugador: Jugador
  camara: Camara
  cercano: Interactuable | null
  tiempo: number // segundos desde que arrancó la sala, para animaciones
  // Lugar al que guiar (la puerta de la gerencia tras crear una solicitud): se marca con una flecha
  // y se apagan los "!" de los muebles, para que la vista vaya ahí.
  guiarA?: Rect | null
}

/** Dibuja un cuadro completo. El contexto ya viene escalado a la resolución lógica. */
export function dibujar(ctx: CanvasRenderingContext2D, atlas: CanvasImageSource, cuadro: Cuadro) {
  const { mapa, jugador, camara, cercano, tiempo, guiarA } = cuadro
  ctx.imageSmoothingEnabled = false
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, ANCHO_LOGICO, ALTO_LOGICO)

  ctx.save()
  ctx.translate(-Math.round(camara.x * T), -Math.round(camara.y * T))

  for (let y = 0; y < mapa.alto; y++) {
    for (let x = 0; x < mapa.ancho; x++) tile(ctx, atlas, mapa.base[y][x], x, y)
  }
  for (const objeto of mapa.objetos) {
    if (objeto.enElPiso) tile(ctx, atlas, objeto.tile, objeto.x, objeto.y)
  }

  // De atrás hacia adelante: lo que tiene el borde de abajo más arriba se dibuja primero.
  type Dibujable = { orden: number; dibujar: () => void }
  const capas: Dibujable[] = mapa.objetos
    .filter((objeto: Objeto) => !objeto.enElPiso)
    .map((objeto) => ({
      orden: objeto.orden ?? objeto.y + 1,
      dibujar: () => tile(ctx, atlas, objeto.tile, objeto.x, objeto.y),
    }))
  for (const persona of mapa.personas) {
    const mira = miradaDe(persona, jugador, cercano)
    capas.push({ orden: persona.y + 1, dibujar: () => dibujarPersona(ctx, atlas, persona, mira) })
  }
  capas.push({ orden: jugador.y, dibujar: () => dibujarJugador(ctx, atlas, jugador) })
  capas.sort((a, b) => a.orden - b.orden)
  for (const capa of capas) capa.dibujar()

  for (const usable of mapa.usables) {
    if (cercano === usable.id) dibujarResaltado(ctx, usable.zona, tiempo)
    else if (!guiarA) dibujarIndicador(ctx, usable.zona, tiempo)
  }
  if (guiarA) dibujarFlecha(ctx, guiarA, tiempo)

  ctx.restore()
}
