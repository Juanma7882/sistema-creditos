import { describe, expect, it } from 'vitest'
import { aDatosActualizacion, aValores } from './conversion'
import type { Solicitud } from './tipos'

const ana: Solicitud = {
  id: 7,
  nombreSolicitante: 'Ana Pérez',
  dni: '30111222',
  monto: 150000.5,
  plazoMeses: 12,
  tasaAnual: 45,
  estado: 'PENDIENTE',
  cuota: 16000,
  totalAPagar: 192000,
  fechaCreacion: '2026-12-07T10:00:00',
}

describe('aValores', () => {
  it('pasa los números a texto para el formulario', () => {
    expect(aValores(ana)).toEqual({
      nombreSolicitante: 'Ana Pérez',
      dni: '30111222',
      monto: '150000.5',
      plazoMeses: '12',
      tasaAnual: '45',
      estado: 'PENDIENTE',
    })
  })
})

describe('aDatosActualizacion', () => {
  it('manda los mismos datos con el estado nuevo y los decimales como texto', () => {
    expect(aDatosActualizacion(ana, 'APROBADA')).toEqual({
      nombreSolicitante: 'Ana Pérez',
      dni: '30111222',
      monto: '150000.50',
      plazoMeses: 12,
      tasaAnual: '45.00',
      estado: 'APROBADA',
    })
  })
})
