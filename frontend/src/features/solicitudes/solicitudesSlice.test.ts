import { describe, expect, it } from 'vitest'
import type { ErrorApi } from './api'
import reducer, { borrarSolicitud, cargarSolicitudes, crearSolicitud, estadoInicial } from './solicitudesSlice'
import type { Solicitud } from './tipos'

// Los reducers son funciones puras: (estado, acción) => estado nuevo. Se prueban sin store ni red.

const ejemplo: Solicitud = {
  id: 1,
  nombreSolicitante: 'Ana Prueba',
  dni: '12345678',
  monto: 100000,
  plazoMeses: 12,
  tasaAnual: 12,
  estado: 'PENDIENTE',
  cuota: 8884.88,
  totalAPagar: 106618.56,
  fechaCreacion: '2026-12-07T04:00:00Z',
}

const errorDeRed: ErrorApi = { tipo: 'red', mensaje: 'No pudimos conectar con el servidor.', errores: [] }

describe('solicitudesSlice', () => {
  it('marca el listado como cargando y después guarda los items', () => {
    let estado = reducer(estadoInicial, cargarSolicitudes.pending('pedido-1', undefined))
    expect(estado.listado.estado).toBe('cargando')

    estado = reducer(estado, cargarSolicitudes.fulfilled([ejemplo], 'pedido-1', undefined))
    expect(estado.listado.estado).toBe('exito')
    expect(estado.items).toEqual([ejemplo])
  })

  it('ignora la respuesta de un pedido viejo si ya se hizo otro', () => {
    let estado = reducer(estadoInicial, cargarSolicitudes.pending('viejo', undefined))
    estado = reducer(estado, cargarSolicitudes.pending('nuevo', 'APROBADA'))
    estado = reducer(estado, cargarSolicitudes.fulfilled([ejemplo], 'viejo', undefined))

    expect(estado.listado.estado).toBe('cargando')
    expect(estado.items).toEqual([])
  })

  it('guarda el error cuando falla el listado', () => {
    let estado = reducer(estadoInicial, cargarSolicitudes.pending('p', undefined))
    estado = reducer(estado, cargarSolicitudes.rejected(null, 'p', undefined, errorDeRed))

    expect(estado.listado.estado).toBe('error')
    expect(estado.listado.error).toEqual(errorDeRed)
  })

  it('agrega la solicitud creada al principio', () => {
    const datos = { nombreSolicitante: 'Ana Prueba', dni: '12345678', monto: '100000', plazoMeses: 12, tasaAnual: '12' }
    let estado = reducer(estadoInicial, crearSolicitud.pending('c', datos))
    expect(estado.guardado.estado).toBe('cargando')

    estado = reducer(estado, crearSolicitud.fulfilled(ejemplo, 'c', datos))
    expect(estado.guardado.estado).toBe('exito')
    expect(estado.items[0]).toEqual(ejemplo)
  })

  it('saca de la lista la solicitud borrada', () => {
    const conItems = { ...estadoInicial, items: [ejemplo, { ...ejemplo, id: 2 }] }
    let estado = reducer(conItems, borrarSolicitud.pending('b', 1))
    expect(estado.borrado.idEnCurso).toBe(1)

    estado = reducer(estado, borrarSolicitud.fulfilled(1, 'b', 1))
    expect(estado.items.map((s) => s.id)).toEqual([2])
    expect(estado.borrado.idEnCurso).toBeNull()
  })
})
