import { describe, expect, it } from 'vitest'
import { elegirModo, type Entorno } from './deteccion'

const equipoNormal: Entorno = {
  reducirMovimiento: false,
  pantallaTactilChica: false,
  nucleos: 8,
  tieneWebGL: true,
  modoForzado: null,
}

describe('elegirModo', () => {
  it('usa 3D en un equipo de escritorio normal', () => {
    expect(elegirModo(equipoNormal)).toBe('3d')
  })

  it('respeta "reducir movimiento"', () => {
    expect(elegirModo({ ...equipoNormal, reducirMovimiento: true })).toBe('simple')
  })

  it('usa la versión simple en celulares', () => {
    expect(elegirModo({ ...equipoNormal, pantallaTactilChica: true })).toBe('simple')
  })

  it('usa la versión simple en equipos con pocos núcleos', () => {
    expect(elegirModo({ ...equipoNormal, nucleos: 2 })).toBe('simple')
  })

  it('sin WebGL siempre es simple, aunque se fuerce 3D', () => {
    expect(elegirModo({ ...equipoNormal, tieneWebGL: false, modoForzado: '3d' })).toBe('simple')
  })

  it('?modo= de la URL le gana a la detección', () => {
    expect(elegirModo({ ...equipoNormal, modoForzado: 'simple' })).toBe('simple')
    expect(elegirModo({ ...equipoNormal, reducirMovimiento: true, modoForzado: '3d' })).toBe('3d')
  })
})
