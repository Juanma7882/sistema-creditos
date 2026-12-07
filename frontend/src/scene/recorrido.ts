// El recorrido de la cámara como datos: cada punto dice dónde está la cámara y hacia dónde
// mira en cierto momento del scroll (progreso de 0 a 1). Entre puntos se interpola.

export type Vector = [number, number, number]

export interface PuntoClave {
  progreso: number
  posicion: Vector
  mira: Vector
  parallax: number // cuánto se mueve la cámara con el mouse (0 = quieta, para poder usar la app)
}

export const RECORRIDO: PuntoClave[] = [
  // Vista frontal del escritorio y la pared (encuadre de la imagen de referencia)
  { progreso: 0, posicion: [0.3, 1.75, 4.2], mira: [0, 1.65, -1.2], parallax: 1 },
  // Acercándose al escritorio
  { progreso: 0.25, posicion: [0.15, 1.45, 2.3], mira: [0, 1.3, -0.4], parallax: 0.6 },
  // Frente al monitor: la app ocupa la vista y la cámara queda quieta
  { progreso: 0.4, posicion: [0, 1.27, 0.98], mira: [0, 1.27, -0.2], parallax: 0 },
  { progreso: 0.58, posicion: [0, 1.27, 0.98], mira: [0, 1.27, -0.2], parallax: 0 },
  // Adentro de la pantalla: tan cerca que la pantalla tapa toda la vista (ahí aparece el árbol)
  { progreso: 0.74, posicion: [0, 1.27, 0.38], mira: [0, 1.27, -0.2], parallax: 0 },
  { progreso: 1, posicion: [0, 1.27, 0.38], mira: [0, 1.27, -0.2], parallax: 0 },
]

// Tramo del scroll en el que la app del monitor está encendida y se puede usar.
export const TRAMO_MONITOR = { desde: 0.37, hasta: 0.61 }

// Desde acá la pantalla se oscurece mientras la cámara entra, y en ENTRADA_PANTALLA.hasta
// aparece la capa con el árbol (ya estamos "adentro").
export const ENTRADA_PANTALLA = { desde: 0.62, hasta: 0.74 }

// Arranca y frena suave (en vez de velocidad constante).
function suavizar(u: number): number {
  return u * u * (3 - 2 * u)
}

function interpolar(a: number, b: number, u: number): number {
  return a + (b - a) * u
}

function interpolarVector(a: Vector, b: Vector, u: number): Vector {
  return [interpolar(a[0], b[0], u), interpolar(a[1], b[1], u), interpolar(a[2], b[2], u)]
}

export function poseEnProgreso(progreso: number, puntos: PuntoClave[] = RECORRIDO): Omit<PuntoClave, 'progreso'> {
  const p = Math.min(Math.max(progreso, 0), 1)

  // Busca el tramo [a, b] que contiene a p.
  let i = 0
  while (i < puntos.length - 2 && p > puntos[i + 1].progreso) i++
  const a = puntos[i]
  const b = puntos[i + 1]

  const u = suavizar((p - a.progreso) / (b.progreso - a.progreso))
  return {
    posicion: interpolarVector(a.posicion, b.posicion, u),
    mira: interpolarVector(a.mira, b.mira, u),
    parallax: interpolar(a.parallax, b.parallax, u),
  }
}
