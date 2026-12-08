import { describe, expect, it } from 'vitest'
import { crearSala } from './mapa'
import { crearJugador, mover, SIN_TECLAS, VELOCIDAD, type Jugador, type Teclas } from './movimiento'

const sala = crearSala()
const mapa = sala.salon

// Simula `segundos` de juego en cuadros de 1/60.
function caminar(jugador: Jugador, teclas: Partial<Teclas>, segundos: number): Jugador {
  let actual = jugador
  for (let t = 0; t < segundos * 60; t++) actual = mover(actual, { ...SIN_TECLAS, ...teclas }, 1 / 60, mapa)
  return actual
}

describe('mover', () => {
  it('avanza en espacio libre y mira hacia donde camina', () => {
    const jugador = crearJugador(12, 10.5)
    const despues = caminar(jugador, { derecha: true }, 0.5)
    expect(despues.x).toBeCloseTo(12 + VELOCIDAD * 0.5, 1)
    expect(despues.y).toBe(10.5)
    expect(despues.direccion).toBe('derecha')
    expect(despues.caminando).toBe(true)
  })

  it('sin teclas se queda quieto', () => {
    const despues = mover(crearJugador(12, 10.5), SIN_TECLAS, 1 / 60, mapa)
    expect(despues).toMatchObject({ x: 12, y: 10.5, caminando: false })
  })

  it('no atraviesa la pared de la izquierda y queda pegado a ella', () => {
    const despues = caminar(crearJugador(3, 11.5), { izquierda: true }, 2)
    // La pared ocupa la columna 0: el borde izquierdo de la caja queda en x = 1.
    expect(despues.x).toBeGreaterThanOrEqual(1.3)
    expect(despues.x).toBeLessThan(1.32)
  })

  it('no sale por la puerta', () => {
    const despues = caminar(crearJugador(12, 12.5), { abajo: true }, 2)
    expect(despues.y).toBeLessThan(14)
  })

  it('no atraviesa el mostrador', () => {
    const despues = caminar(crearJugador(11.5, 7), { arriba: true }, 2)
    expect(despues.y - 0.3).toBeGreaterThanOrEqual(5)
  })

  it('en diagonal contra una pared se desliza por el otro eje', () => {
    const inicio = crearJugador(1.4, 10.5) // pegado a la pared izquierda
    const despues = caminar(inicio, { izquierda: true, arriba: true }, 0.25)
    expect(despues.x).toBeCloseTo(1.3, 1)
    expect(despues.y).toBeLessThan(10.5 - 0.5)
  })

  it('la diagonal no es más rápida que en línea recta', () => {
    const inicio = crearJugador(12, 10.5)
    const recto = caminar(inicio, { derecha: true }, 0.25)
    const diagonal = caminar(inicio, { derecha: true, arriba: true }, 0.25)
    const distanciaRecta = Math.hypot(recto.x - inicio.x, recto.y - inicio.y)
    const distanciaDiagonal = Math.hypot(diagonal.x - inicio.x, diagonal.y - inicio.y)
    expect(distanciaDiagonal).toBeCloseTo(distanciaRecta, 5)
  })

  it('un cuadro muy largo no salta paredes', () => {
    const despues = mover(crearJugador(1.5, 11.5), { ...SIN_TECLAS, izquierda: true }, 5, mapa)
    expect(despues.x).toBeGreaterThanOrEqual(1.3)
  })
})
