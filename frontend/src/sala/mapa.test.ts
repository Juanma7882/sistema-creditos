import { describe, expect, it } from 'vitest'
import { crearMapa, esSolido } from './mapa'

const mapa = crearMapa()

describe('crearMapa', () => {
  it('todas las filas tienen el mismo ancho', () => {
    expect(mapa.base.every((fila) => fila.length === mapa.ancho)).toBe(true)
    expect(mapa.base.flat().every((tile) => tile !== undefined)).toBe(true)
  })

  it('el borde es sólido, incluida la puerta', () => {
    for (let x = 0; x < mapa.ancho; x++) {
      expect(esSolido(mapa, x, 0)).toBe(true)
      expect(esSolido(mapa, x, mapa.alto - 1)).toBe(true)
    }
    for (let y = 0; y < mapa.alto; y++) {
      expect(esSolido(mapa, 0, y)).toBe(true)
      expect(esSolido(mapa, mapa.ancho - 1, y)).toBe(true)
    }
  })

  it('fuera del mapa cuenta como sólido', () => {
    expect(esSolido(mapa, -1, 5)).toBe(true)
    expect(esSolido(mapa, 5, mapa.alto)).toBe(true)
  })

  it('el inicio está libre', () => {
    expect(esSolido(mapa, Math.floor(mapa.inicio.x), Math.floor(mapa.inicio.y))).toBe(false)
  })

  it('la mesa es sólida y se puede llegar por arriba y por los costados', () => {
    expect(esSolido(mapa, 3, 8)).toBe(true)
    expect(esSolido(mapa, 4, 8)).toBe(true)
    expect(esSolido(mapa, 3, 7)).toBe(false)
    expect(esSolido(mapa, 2, 8)).toBe(false)
    expect(esSolido(mapa, 5, 8)).toBe(false)
  })

  it('los personajes son sólidos y la entrada queda libre', () => {
    for (const persona of mapa.personas.filter((p) => p.id !== 'empleada')) {
      expect(esSolido(mapa, persona.x, persona.y)).toBe(true)
    }
    expect(esSolido(mapa, 11, 12)).toBe(false)
    expect(esSolido(mapa, 12, 12)).toBe(false)
  })

  it('el mostrador cierra el lugar de la empleada', () => {
    for (let x = 7; x <= 16; x++) expect(esSolido(mapa, x, 4)).toBe(true)
    expect(esSolido(mapa, 7, 3)).toBe(true)
    expect(esSolido(mapa, 16, 3)).toBe(true)
  })

  it('los muebles altos solo bloquean su parte de abajo', () => {
    expect(esSolido(mapa, 1, 13)).toBe(true) // maceta
    expect(esSolido(mapa, 1, 12)).toBe(false) // hojas de la planta
    expect(esSolido(mapa, 19, 3)).toBe(true) // cajero
    expect(esSolido(mapa, 19, 4)).toBe(false)
  })

  it('cada personaje tiene sus tres vistas y una mirada por defecto', () => {
    for (const persona of mapa.personas) {
      expect(new Set(Object.values(persona.vistas)).size).toBe(3)
      expect(['arriba', 'abajo', 'izquierda', 'derecha']).toContain(persona.mira)
    }
  })
})
