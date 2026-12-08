/**
 * Modelo del árbol de Navidad 3D, inspirado en el pen "Christmas Tree 2026" de NANOUU
 * (codepen.io/antoniasymeonidou). Reescrito para Three.js y simplificado.
 *
 * El árbol es un cono. Cada cosa (aguja, luz, adorno) nace en coordenadas del cono
 *   h = altura (0 abajo, 1 arriba), a = ángulo alrededor del eje, r = distancia al eje (0 a 1)
 * y se pasa a metros. El árbol "se arma" solo: tres cometas suben en espiral y cada cosa
 * aparece cuando pasan cerca (`aparece`, de 0 a 1). Las listas salen ordenadas por `aparece`,
 * así para mostrar lo armado alcanza con dibujar las primeras N.
 *
 * Archivo sin Three.js ni React: son solo números, y se puede testear.
 */

export type Vec3 = [number, number, number]

const TAU = Math.PI * 2
const PISOS = 6 // escalones de ramas
const VUELTAS = 6 // vueltas de cada tira de luces
export const TIRAS = 3
const ALTURA_TIRAS = 0.95

// Medidas en metros (local al árbol: el eje es x = z = 0 y el piso es y = 0).
export const ALTURA = 1.9
export const RADIO = 0.62
export const BASE = 0.2 // donde arranca el follaje (debajo van la maceta y el tronco)
export const DURACION_ARMADO = 8 // segundos

// Radio del árbol a cada altura: se achica hacia arriba y en cada piso se ensancha (forma de escalones).
export function perfil(h: number) {
  const dentroDelPiso = (h * PISOS) % 1
  return (1 - h) * (0.76 + 0.24 * (1 - dentroDelPiso) ** 1.4)
}
const radioTira = (h: number) => (1 - h) * 0.95 + 0.015

/** De coordenadas del cono a metros. */
export function aMetros(h: number, a: number, r: number): Vec3 {
  return [Math.cos(a) * r * RADIO, BASE + h * ALTURA, Math.sin(a) * r * RADIO]
}

// En qué momento del armado (0 a 1) pasa una cometa cerca del punto (h, a).
export function momentoDeAparicion(h: number, a: number) {
  const avance = h / ALTURA_TIRAS
  const anguloCometa = avance * VUELTAS * TAU
  let distancia = TAU
  for (let tira = 0; tira < TIRAS; tira++) {
    let d = (a - anguloCometa - (tira * TAU) / TIRAS) % TAU
    if (d < 0) d += TAU
    distancia = Math.min(distancia, d)
  }
  return avance + distancia / (VUELTAS * TAU)
}

/** Dónde está la cabeza de cada cometa en cierto momento del armado. */
export function posicionCometa(tira: number, armado: number): Vec3 {
  const avance = Math.min(1, Math.max(0, armado))
  const h = avance * ALTURA_TIRAS
  return aMetros(h, avance * VUELTAS * TAU + (tira * TAU) / TIRAS, radioTira(h) + 0.04)
}

// Colores como [r, g, b] de 0 a 1. Los verdes van del más oscuro (adentro) al más claro (afuera).
export const VERDES: Vec3[] = Array.from({ length: 8 }, (_, i) => [0.03 + i * 0.012, 0.12 + i * 0.045, 0.06 + i * 0.022])
const rgb = (r: number, g: number, b: number): Vec3 => [r / 255, g / 255, b / 255]
const CREMA = rgb(255, 236, 196)
const CALIDO = rgb(255, 196, 112)
const AMBAR = rgb(255, 148, 52)
const DORADO = rgb(255, 214, 118)
const ROJO = rgb(255, 72, 62)
const LILA = rgb(216, 180, 254)
export const COLOR_COMETA = CREMA
const COLORES_TIRA = [
  [CREMA, CALIDO],
  [DORADO, AMBAR],
  [ROJO, DORADO, LILA, AMBAR, CREMA],
]
const COLORES_ADORNO: Vec3[] = [rgb(196, 0, 31), rgb(217, 165, 32), rgb(196, 181, 253)]

export interface Aguja { desde: Vec3; hasta: Vec3; verde: number; aparece: number }
export interface Luz { posicion: Vec3; color: Vec3; fase: number; velocidad: number; aparece: number }
export interface Adorno { posicion: Vec3; tam: number; color: Vec3; aparece: number }

export interface Piezas {
  agujas: Aguja[]
  lucesTira: Luz[] // las de las tiras en espiral (más grandes)
  lucesSueltas: Luz[] // lucecitas entre las ramas
  adornos: Adorno[]
}

const porAparicion = (x: { aparece: number }, y: { aparece: number }) => x.aparece - y.aparece

export function crearPiezas(azar: () => number = Math.random): Piezas {
  const entre = (min: number, max: number) => min + azar() * (max - min)
  const elegir = <T>(lista: T[]): T => lista[Math.floor(azar() * lista.length)]

  // La raíz cuadrada reparte más agujas abajo, donde el árbol es más ancho.
  const agujas: Aguja[] = []
  for (let i = 0; i < 7000; i++) {
    const h = (1 - Math.sqrt(azar())) * 0.98
    const a = entre(0, TAU)
    const profundidad = Math.sqrt(azar())
    const desde = aMetros(h, a, perfil(h) * (0.4 + 0.6 * profundidad))
    const largo = entre(0.035, 0.08) * (1 - h * 0.4)
    // Cada aguja sale hacia afuera y un poco hacia abajo, como una rama que cuelga.
    const hasta: Vec3 = [desde[0] + Math.cos(a) * largo * 0.8, desde[1] - largo * 0.45, desde[2] + Math.sin(a) * largo * 0.8]
    agujas.push({
      desde,
      hasta,
      verde: Math.min(VERDES.length - 1, Math.floor(profundidad * VERDES.length * 0.75 + azar() * 3)),
      aparece: momentoDeAparicion(h, a),
    })
  }

  // Tiras de luces en espiral: cada luz aparece justo cuando pasa su cometa.
  const lucesTira: Luz[] = []
  COLORES_TIRA.forEach((colores, tira) => {
    for (let i = 0; i < 120; i++) {
      const avance = i / 120
      const h = avance * ALTURA_TIRAS
      lucesTira.push({
        posicion: aMetros(h, avance * VUELTAS * TAU + (tira * TAU) / TIRAS, radioTira(h)),
        color: colores[i % colores.length],
        fase: entre(0, TAU),
        velocidad: entre(1.2, 3.2),
        aparece: avance,
      })
    }
  })

  const lucesSueltas: Luz[] = []
  for (let i = 0; i < 280; i++) {
    const h = (1 - Math.sqrt(azar())) * 0.92
    const a = entre(0, TAU)
    lucesSueltas.push({
      posicion: aMetros(h, a, perfil(h) * entre(0.7, 1)),
      color: elegir([CREMA, CALIDO, DORADO, AMBAR, LILA]),
      fase: entre(0, TAU),
      velocidad: entre(0.8, 2.5),
      aparece: momentoDeAparicion(h, a),
    })
  }

  const adornos: Adorno[] = []
  for (let i = 0; i < 34; i++) {
    const h = (1 - Math.sqrt(azar())) * 0.82 + 0.04
    const a = entre(0, TAU)
    adornos.push({
      posicion: aMetros(h, a, perfil(h) * 0.98),
      tam: entre(0.03, 0.045) * (1 - h * 0.3),
      color: elegir(COLORES_ADORNO),
      aparece: momentoDeAparicion(h, a) + 0.01,
    })
  }

  return {
    agujas: agujas.sort(porAparicion),
    lucesTira: lucesTira.sort(porAparicion),
    lucesSueltas: lucesSueltas.sort(porAparicion),
    adornos: adornos.sort(porAparicion),
  }
}

/** Cuántas piezas de una lista (ordenada por `aparece`) ya aparecieron. Búsqueda binaria. */
export function cuantasAparecieron(lista: { aparece: number }[], armado: number): number {
  let bajo = 0
  let alto = lista.length
  while (bajo < alto) {
    const medio = (bajo + alto) >> 1
    if (lista[medio].aparece <= armado) bajo = medio + 1
    else alto = medio
  }
  return bajo
}
