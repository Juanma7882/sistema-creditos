import { esSolido, type Mapa } from './mapa'

export type Direccion = 'arriba' | 'abajo' | 'izquierda' | 'derecha'

export interface Teclas {
  arriba: boolean
  abajo: boolean
  izquierda: boolean
  derecha: boolean
}

export interface Jugador {
  x: number // centro de los pies, en tiles
  y: number
  direccion: Direccion
  caminando: boolean
  tiempoCaminando: number // segundos; sirve para animar el paso
}

export const SIN_TECLAS: Teclas = { arriba: false, abajo: false, izquierda: false, derecha: false }

export const VELOCIDAD = 4 // tiles por segundo
export const DT_MAXIMO = 0.05 // si un cuadro tarda más (pestaña en segundo plano), no se salta paredes
// Caja de colisión alrededor de los pies: más chica que el tile para pasar entre muebles.
export const MEDIO_ANCHO = 0.3
export const ALTO_CAJA = 0.3
const MARGEN = 0.001

export function crearJugador(x: number, y: number): Jugador {
  return { x, y, direccion: 'arriba', caminando: false, tiempoCaminando: 0 }
}

function chocaEn(mapa: Mapa, x: number, y: number): boolean {
  const izquierda = Math.floor(x - MEDIO_ANCHO)
  const derecha = Math.floor(x + MEDIO_ANCHO - MARGEN)
  const arriba = Math.floor(y - ALTO_CAJA)
  const abajo = Math.floor(y - MARGEN)
  for (let ty = arriba; ty <= abajo; ty++) {
    for (let tx = izquierda; tx <= derecha; tx++) {
      if (esSolido(mapa, tx, ty)) return true
    }
  }
  return false
}

// Mueve sobre un eje. Si choca, deja la caja pegada al borde del tile en vez de no moverse:
// así no queda un hueco entre el personaje y la pared.
function moverEnX(mapa: Mapa, x: number, y: number, dx: number): number {
  if (dx === 0 || !chocaEn(mapa, x + dx, y)) return x + dx
  if (dx > 0) return Math.floor(x + dx + MEDIO_ANCHO) - MEDIO_ANCHO - MARGEN
  return Math.floor(x + dx - MEDIO_ANCHO) + 1 + MEDIO_ANCHO + MARGEN
}

function moverEnY(mapa: Mapa, x: number, y: number, dy: number): number {
  if (dy === 0 || !chocaEn(mapa, x, y + dy)) return y + dy
  if (dy > 0) return Math.floor(y + dy) - MARGEN
  return Math.floor(y + dy - ALTO_CAJA) + 1 + ALTO_CAJA + MARGEN
}

/** Función pura: devuelve el jugador después de `dt` segundos con esas teclas apretadas. */
export function mover(jugador: Jugador, teclas: Teclas, dt: number, mapa: Mapa): Jugador {
  const paso = Math.min(Math.max(dt, 0), DT_MAXIMO)
  let ejeX = (teclas.derecha ? 1 : 0) - (teclas.izquierda ? 1 : 0)
  let ejeY = (teclas.abajo ? 1 : 0) - (teclas.arriba ? 1 : 0)

  if (ejeX === 0 && ejeY === 0) {
    return { ...jugador, caminando: false, tiempoCaminando: 0 }
  }

  // En diagonal se normaliza: si no, iría ~1,41 veces más rápido.
  if (ejeX !== 0 && ejeY !== 0) {
    ejeX *= Math.SQRT1_2
    ejeY *= Math.SQRT1_2
  }

  // Mira hacia donde más se mueve; en diagonal pura gana el eje horizontal.
  const direccion: Direccion =
    Math.abs(ejeX) >= Math.abs(ejeY) ? (ejeX > 0 ? 'derecha' : 'izquierda') : ejeY > 0 ? 'abajo' : 'arriba'

  // Cada eje por separado: contra una pared, el personaje se desliza por el otro eje.
  const x = moverEnX(mapa, jugador.x, jugador.y, ejeX * VELOCIDAD * paso)
  const y = moverEnY(mapa, x, jugador.y, ejeY * VELOCIDAD * paso)

  return { x, y, direccion, caminando: true, tiempoCaminando: jugador.tiempoCaminando + paso }
}
