import { describe, expect, it } from 'vitest'
import { elegirModoSolicitud, type EntornoSolicitud } from './deteccion'

const escritorio: EntornoSolicitud = {
  reducirMovimiento: false,
  pantallaTactilChica: false,
  enIframe: false,
  tieneCanvas2D: true,
  modoForzado: null,
}

describe('elegirModoSolicitud', () => {
  it('muestra la sala en una computadora común', () => {
    expect(elegirModoSolicitud(escritorio)).toBe('sala')
  })

  it('respeta ?modo=clasico', () => {
    expect(elegirModoSolicitud({ ...escritorio, modoForzado: 'clasico' })).toBe('clasico')
  })

  it('respeta "reducir movimiento"', () => {
    expect(elegirModoSolicitud({ ...escritorio, reducirMovimiento: true })).toBe('clasico')
  })

  it('usa el clásico en pantallas táctiles chicas', () => {
    expect(elegirModoSolicitud({ ...escritorio, pantallaTactilChica: true })).toBe('clasico')
  })

  it('usa el clásico dentro de un iframe (monitor del recorrido 3D)', () => {
    expect(elegirModoSolicitud({ ...escritorio, enIframe: true })).toBe('clasico')
  })

  it('?modo=sala fuerza la sala aunque haya motivos para el clásico', () => {
    expect(
      elegirModoSolicitud({ ...escritorio, modoForzado: 'sala', reducirMovimiento: true, enIframe: true }),
    ).toBe('sala')
  })

  it('sin canvas 2D siempre es clásico, aunque se fuerce la sala', () => {
    expect(elegirModoSolicitud({ ...escritorio, tieneCanvas2D: false, modoForzado: 'sala' })).toBe('clasico')
  })

  it('ignora valores desconocidos de ?modo', () => {
    expect(elegirModoSolicitud({ ...escritorio, modoForzado: 'otro' })).toBe('sala')
  })
})
