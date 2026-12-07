import { describe, expect, it } from 'vitest'
import { formatearMoneda, formatearTasa } from './formato'

// Intl separa "$" del número con un espacio duro (U+00A0); lo pasamos a espacio común para comparar.
const normalizar = (texto: string) => texto.replace(/ /g, ' ')

describe('formato es-AR', () => {
  it('formatea pesos con punto de miles y coma decimal', () => {
    expect(normalizar(formatearMoneda(8884.88))).toBe('$ 8.884,88')
    expect(normalizar(formatearMoneda(106618.56))).toBe('$ 106.618,56')
  })

  it('siempre muestra dos decimales', () => {
    expect(normalizar(formatearMoneda(1200))).toBe('$ 1.200,00')
  })

  it('formatea la tasa como porcentaje', () => {
    expect(formatearTasa(75.5)).toBe('75,50 %')
  })
})
