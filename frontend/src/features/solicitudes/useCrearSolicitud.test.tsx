import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Provider } from 'react-redux'
import { MemoryRouter, useLocation } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { store } from '../../app/store'
import type { DatosActualizacion, Solicitud } from './tipos'
import { useCrearSolicitud } from './useCrearSolicitud'

const DATOS: DatosActualizacion = {
  nombreSolicitante: 'Ana Pérez',
  dni: '30111222',
  monto: '100000',
  plazoMeses: 12,
  tasaAnual: '45',
  estado: 'PENDIENTE',
}

const CREADA: Solicitud = {
  id: 1,
  nombreSolicitante: 'Ana Pérez',
  dni: '30111222',
  monto: 100000,
  plazoMeses: 12,
  tasaAnual: 45,
  estado: 'PENDIENTE',
  cuota: 10000,
  totalAPagar: 120000,
  fechaCreacion: '2026-12-07T10:00:00',
}

function envoltorio({ children }: { children: ReactNode }) {
  return (
    <Provider store={store}>
      <MemoryRouter initialEntries={['/app/nueva']}>{children}</MemoryRouter>
    </Provider>
  )
}

// El hook y, al lado, dónde quedó el router.
function useConUbicacion(opciones?: Parameters<typeof useCrearSolicitud>[0]) {
  return { alta: useCrearSolicitud(opciones), ubicacion: useLocation() }
}

describe('useCrearSolicitud', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(CREADA), { status: 201 })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sin opciones, al crear vuelve a la lista con el aviso', async () => {
    const { result } = renderHook(() => useConUbicacion(), { wrapper: envoltorio })
    await act(() => result.current.alta.crear(DATOS))
    expect(result.current.ubicacion.pathname).toBe('/app')
    expect(result.current.ubicacion.state).toEqual({ aviso: 'Solicitud creada.' })
  })

  it('con alCrear, avisa con la solicitud creada y no navega', async () => {
    const alCrear = vi.fn()
    const { result } = renderHook(() => useConUbicacion({ alCrear }), { wrapper: envoltorio })
    await act(() => result.current.alta.crear(DATOS))
    expect(alCrear).toHaveBeenCalledWith(CREADA)
    expect(result.current.ubicacion.pathname).toBe('/app/nueva')
  })
})
