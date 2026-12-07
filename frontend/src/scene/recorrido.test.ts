import { describe, expect, it } from 'vitest'
import { poseEnProgreso, type PuntoClave } from './recorrido'

const puntos: PuntoClave[] = [
  { progreso: 0, posicion: [0, 0, 0], mira: [0, 0, -1], parallax: 1 },
  { progreso: 0.5, posicion: [10, 0, 0], mira: [10, 0, -1], parallax: 0 },
  { progreso: 1, posicion: [10, 10, 0], mira: [10, 10, -1], parallax: 1 },
]

describe('poseEnProgreso', () => {
  it('devuelve exactamente los puntos clave en sus extremos', () => {
    expect(poseEnProgreso(0, puntos).posicion).toEqual([0, 0, 0])
    expect(poseEnProgreso(0.5, puntos).posicion).toEqual([10, 0, 0])
    expect(poseEnProgreso(1, puntos).posicion).toEqual([10, 10, 0])
  })

  it('a mitad de un tramo queda a mitad de camino', () => {
    // El suavizado es simétrico: en u = 0.5 vale 0.5.
    expect(poseEnProgreso(0.25, puntos).posicion).toEqual([5, 0, 0])
    expect(poseEnProgreso(0.25, puntos).parallax).toBe(0.5)
  })

  it('arranca más lento que una línea recta', () => {
    const [x] = poseEnProgreso(0.05, puntos).posicion
    expect(x).toBeLessThan(1) // en línea recta sería 1
  })

  it('limita el progreso entre 0 y 1', () => {
    expect(poseEnProgreso(-3, puntos).posicion).toEqual([0, 0, 0])
    expect(poseEnProgreso(7, puntos).posicion).toEqual([10, 10, 0])
  })
})
