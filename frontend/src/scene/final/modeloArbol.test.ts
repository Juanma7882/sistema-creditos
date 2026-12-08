import { describe, expect, it } from 'vitest'
import { ALTURA, BASE, crearPiezas, cuantasAparecieron, RADIO } from './modeloArbol'

const piezas = crearPiezas()

describe('crearPiezas', () => {
  it('deja cada lista ordenada por momento de aparición', () => {
    for (const lista of Object.values(piezas)) {
      for (let i = 1; i < lista.length; i++) expect(lista[i].aparece).toBeGreaterThanOrEqual(lista[i - 1].aparece)
    }
  })

  it('pone todo adentro del cono del árbol', () => {
    for (const luz of [...piezas.lucesTira, ...piezas.lucesSueltas]) {
      const [x, y, z] = luz.posicion
      expect(y).toBeGreaterThanOrEqual(BASE)
      expect(y).toBeLessThanOrEqual(BASE + ALTURA)
      expect(Math.hypot(x, z)).toBeLessThanOrEqual(RADIO)
    }
  })
})

describe('cuantasAparecieron', () => {
  const lista = [0.1, 0.2, 0.2, 0.5, 0.9].map((aparece) => ({ aparece }))

  it('cuenta las piezas que ya pasaron su momento', () => {
    expect(cuantasAparecieron(lista, 0)).toBe(0)
    expect(cuantasAparecieron(lista, 0.2)).toBe(3)
    expect(cuantasAparecieron(lista, 0.6)).toBe(4)
    expect(cuantasAparecieron(lista, 2)).toBe(5)
  })

  it('al terminar el armado aparecen todas las piezas reales', () => {
    expect(cuantasAparecieron(piezas.agujas, 2)).toBe(piezas.agujas.length)
    expect(cuantasAparecieron(piezas.adornos, 2)).toBe(piezas.adornos.length)
  })
})
