import { describe, expect, it } from 'vitest'
import { calcularCamara, VISTA_ALTO, VISTA_ANCHO } from './dibujo'
import { crearSala } from './mapa'
import { crearJugador } from './movimiento'

const sala = crearSala()

describe('calcularCamara', () => {
  it('una habitación más chica que la vista queda centrada', () => {
    const { oficina } = sala
    const camara = calcularCamara(crearJugador(2, 4), oficina)
    expect(camara.x).toBeCloseTo((oficina.ancho - VISTA_ANCHO) / 2, 1)
    expect(camara.y).toBeCloseTo((oficina.alto - VISTA_ALTO) / 2, 1)
    expect(camara.x).toBeLessThan(0)
    // No depende de dónde esté el personaje.
    expect(calcularCamara(crearJugador(12, 8), oficina)).toEqual(camara)
  })

  it('en el salón, sigue al personaje sin salirse de los bordes', () => {
    const { salon } = sala
    expect(calcularCamara(crearJugador(12, 2), salon)).toEqual({ x: 0, y: 0 })
    expect(calcularCamara(crearJugador(12, 14), salon)).toEqual({ x: 0, y: salon.alto - VISTA_ALTO })
  })
})
