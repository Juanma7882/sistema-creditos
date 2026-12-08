import { describe, expect, it } from 'vitest'
import { crearSala, esSolido } from './mapa'

const sala = crearSala()
const mapa = sala.salon

describe('salón', () => {
  it('todas las filas tienen el mismo ancho', () => {
    expect(mapa.base.every((fila) => fila.length === mapa.ancho)).toBe(true)
    expect(mapa.base.flat().every((tile) => tile !== undefined)).toBe(true)
  })

  it('el borde es sólido, incluida la puerta de la calle', () => {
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

  it('la puerta de la gerencia se puede pisar y el resto de la pared del fondo no', () => {
    for (const x of [5, 6]) {
      expect(esSolido(mapa, x, 1)).toBe(false)
      expect(esSolido(mapa, x, 2)).toBe(false)
    }
    expect(esSolido(mapa, 4, 2)).toBe(true)
    expect(esSolido(mapa, 7, 2)).toBe(true)
  })
})

describe('oficina', () => {
  const oficina = sala.oficina

  it('todas las filas tienen el mismo ancho y cada celda tiene tile', () => {
    expect(oficina.base.every((fila) => fila.length === oficina.ancho)).toBe(true)
    expect(oficina.base.flat().every((tile) => tile !== undefined)).toBe(true)
  })

  it('el borde es sólido salvo su puerta', () => {
    for (let x = 0; x < oficina.ancho; x++) {
      expect(esSolido(oficina, x, 0)).toBe(true)
      expect(esSolido(oficina, x, oficina.alto - 1)).toBe(x !== 10 && x !== 11)
    }
    for (let y = 0; y < oficina.alto; y++) {
      expect(esSolido(oficina, 0, y)).toBe(true)
      expect(esSolido(oficina, oficina.ancho - 1, y)).toBe(true)
    }
  })

  it('casi llena la vista sin pasarse', () => {
    expect(oficina.ancho).toBeLessThanOrEqual(24)
    expect(oficina.alto).toBeLessThanOrEqual(13.5)
    expect(oficina.ancho * oficina.alto).toBeGreaterThan(24 * 13.5 * 0.8)
  })

  it('el escritorio es sólido y su frente está libre', () => {
    for (const x of [9, 10, 11]) {
      expect(esSolido(oficina, x, 5)).toBe(true)
      expect(esSolido(oficina, x, 6)).toBe(false)
    }
  })
})

describe('puertas', () => {
  const habitaciones = Object.values(sala)
  const todas = habitaciones.flatMap((h) => h.puertas.map((puerta) => ({ desde: h.id, puerta })))

  it('cada habitación tiene una puerta a la otra', () => {
    expect(todas.map(({ desde, puerta }) => `${desde}->${puerta.destino.habitacion}`).sort()).toEqual([
      'oficina->salon',
      'salon->oficina',
    ])
  })

  it('cada destino es piso libre y no pisa ninguna puerta', () => {
    for (const { puerta } of todas) {
      const destino = sala[puerta.destino.habitacion]
      const { x, y } = puerta.destino
      expect(esSolido(destino, Math.floor(x), Math.floor(y))).toBe(false)
      for (const otra of destino.puertas) {
        const z = otra.zona
        const adentro = x >= z.x && x <= z.x + z.ancho && y >= z.y && y <= z.y + z.alto
        expect(adentro).toBe(false)
      }
    }
  })
})
