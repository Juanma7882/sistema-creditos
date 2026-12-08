import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearStore } from '../app/store'
import type { EstadoSolicitud, Solicitud } from '../features/solicitudes/tipos'
import { Expediente } from './Expediente'

function solicitud(id: number, nombre: string, estado: EstadoSolicitud): Solicitud {
  return {
    id,
    nombreSolicitante: nombre,
    dni: `3011122${id}`,
    monto: 100000,
    plazoMeses: 12,
    tasaAnual: 45,
    estado,
    cuota: 10000,
    totalAPagar: 120000,
    fechaCreacion: '2026-12-07T10:00:00',
  }
}

type Pedido = { metodo: string; url: string; cuerpo: unknown }

/**
 * Un backend de mentira en memoria: lista con filtro, PUT y DELETE. `falla` permite forzar la
 * respuesta del próximo pedido que coincida.
 */
function backendFalso(inicial: Solicitud[]) {
  let datos = [...inicial]
  const pedidos: Pedido[] = []
  const fallas: { metodo: string; estado: number; mensaje: string; red?: boolean }[] = []

  const responder = (cuerpo: unknown, estado = 200) =>
    new Response(estado === 204 ? null : JSON.stringify(cuerpo), { status: estado })

  const fetchFalso = vi.fn(async (entrada: string | URL | Request, opciones: RequestInit = {}) => {
    const url = String(entrada)
    const metodo = opciones.method ?? 'GET'
    const cuerpo = opciones.body ? JSON.parse(String(opciones.body)) : undefined
    pedidos.push({ metodo, url, cuerpo })

    const i = fallas.findIndex((f) => f.metodo === metodo)
    if (i !== -1) {
      const [falla] = fallas.splice(i, 1)
      if (falla.red) throw new TypeError('Failed to fetch')
      return responder({ estado: falla.estado, mensaje: falla.mensaje, errores: [] }, falla.estado)
    }

    if (url.includes('/simulacion')) return responder({ cuota: 9999, totalAPagar: 119988 })
    const id = Number(url.match(/\/api\/solicitudes\/(\d+)/)?.[1])
    if (metodo === 'GET') {
      const estado = new URL(url, 'http://x').searchParams.get('estado')
      return responder(estado ? datos.filter((s) => s.estado === estado) : datos)
    }
    if (metodo === 'PUT') {
      const cambios = cuerpo as Record<string, string | number>
      const actual = datos.find((s) => s.id === id)!
      const nueva: Solicitud = {
        ...actual,
        ...cambios,
        monto: Number(cambios.monto),
        tasaAnual: Number(cambios.tasaAnual),
        cuota: Number(cambios.monto) / 10,
      } as Solicitud
      datos = datos.map((s) => (s.id === id ? nueva : s))
      return responder(nueva)
    }
    if (metodo === 'DELETE') {
      datos = datos.filter((s) => s.id !== id)
      return responder(null, 204)
    }
    return responder({ mensaje: 'no' }, 500)
  })

  return {
    fetchFalso,
    pedidos,
    falla: (metodo: string, estado: number, mensaje: string, red = false) =>
      fallas.push({ metodo, estado, mensaje, red }),
    pedidosDe: (metodo: string) => pedidos.filter((p) => p.metodo === metodo && !p.url.includes('/simulacion')),
  }
}

let backend: ReturnType<typeof backendFalso>

function renderizar() {
  const onCerrar = vi.fn()
  render(
    <Provider store={crearStore()}>
      <MemoryRouter>
        <Expediente abierto onCerrar={onCerrar} />
      </MemoryRouter>
    </Provider>,
  )
  return { onCerrar }
}

async function ficha(nombre: string) {
  return screen.findByRole('article', { name: nombre })
}

describe('Expediente', () => {
  beforeEach(() => {
    // jsdom no implementa showModal ni close de <dialog>: alcanza con el atributo y el evento.
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.setAttribute('open', '')
      },
    })
    Object.defineProperty(HTMLDialogElement.prototype, 'close', {
      configurable: true,
      value(this: HTMLDialogElement) {
        this.removeAttribute('open')
        this.dispatchEvent(new Event('close'))
      },
    })
    backend = backendFalso([
      solicitud(1, 'Ana', 'PENDIENTE'),
      solicitud(2, 'Beto', 'PENDIENTE'),
      solicitud(3, 'Carla', 'APROBADA'),
    ])
    vi.stubGlobal('fetch', backend.fetchFalso)
  })

  afterEach(() => {
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).showModal
    delete (HTMLDialogElement.prototype as Partial<HTMLDialogElement>).close
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('abre en Pendientes con un diálogo "Solicitudes"', async () => {
    renderizar()
    expect(screen.getByRole('dialog', { name: 'Solicitudes' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Pendientes' })).toHaveAttribute('aria-selected', 'true')
    expect(await ficha('Ana')).toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Beto' })).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Carla' })).not.toBeInTheDocument()
    expect(backend.pedidosDe('GET')[0].url).toContain('estado=PENDIENTE')
  })

  it('cambiar de cuaderno pide y muestra solo esas', async () => {
    renderizar()
    await ficha('Ana')
    await userEvent.click(screen.getByRole('tab', { name: 'Aprobadas' }))
    expect(await ficha('Carla')).toBeInTheDocument()
    expect(screen.queryByRole('article', { name: 'Ana' })).not.toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Aprobadas' })).toHaveAttribute('aria-selected', 'true')
    expect(backend.pedidosDe('GET').at(-1)!.url).toContain('estado=APROBADA')
  })

  it('las flechas mueven entre cuadernos', async () => {
    renderizar()
    await ficha('Ana')
    screen.getByRole('tab', { name: 'Pendientes' }).focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'Aprobadas' })).toHaveFocus()
    expect(screen.getByRole('tab', { name: 'Aprobadas' })).toHaveAttribute('aria-selected', 'true')
  })

  it('con el backend caído muestra el error y "Reintentar" vuelve a pedir', async () => {
    backend.falla('GET', 0, '', true)
    renderizar()
    expect(await screen.findByText('No pudimos conectar con el servidor.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await ficha('Ana')).toBeInTheDocument()
  })

  it('aprobar manda el PUT con APROBADA, sella la ficha y después la saca de Pendientes', async () => {
    renderizar()
    const ana = await ficha('Ana')
    await userEvent.click(within(ana).getByRole('button', { name: 'Aprobar la solicitud de Ana' }))
    expect(screen.getByText(/va a quedar aprobada/)).toBeInTheDocument()

    vi.useFakeTimers({ shouldAdvanceTime: true })
    await userEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('La solicitud de Ana quedó aprobada.'))
    const put = backend.pedidosDe('PUT')[0]
    expect(put.url).toMatch(/\/api\/solicitudes\/1$/)
    expect(put.cuerpo).toEqual({
      nombreSolicitante: 'Ana',
      dni: '30111221',
      monto: '100000.00',
      plazoMeses: 12,
      tasaAnual: '45.00',
      estado: 'APROBADA',
    })
    // El sello se ve un momento...
    expect(within(screen.getByRole('article', { name: 'Ana' })).getByText('APROBADA')).toBeInTheDocument()
    // ...y después la ficha se va del cuaderno de pendientes.
    await act(() => vi.advanceTimersByTimeAsync(1300))
    expect(screen.queryByRole('article', { name: 'Ana' })).not.toBeInTheDocument()
    expect(screen.getByRole('article', { name: 'Beto' })).toBeInTheDocument()
  })

  it('al cancelar la confirmación no se manda nada', async () => {
    renderizar()
    const ana = await ficha('Ana')
    await userEvent.click(within(ana).getByRole('button', { name: 'Rechazar la solicitud de Ana' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(backend.pedidosDe('PUT')).toHaveLength(0)
    expect(within(screen.getByRole('article', { name: 'Ana' })).getByText('Pendiente')).toBeInTheDocument()
  })

  it('si ya la decidió otra persona (409) muestra el error y vuelve a pedir la lista', async () => {
    renderizar()
    const ana = await ficha('Ana')
    const pedidosAntes = backend.pedidosDe('GET').length
    backend.falla('PUT', 409, 'La solicitud 1 está APROBADA y solo se pueden editar las pendientes')
    await userEvent.click(within(ana).getByRole('button', { name: 'Aprobar la solicitud de Ana' }))
    await userEvent.click(screen.getByRole('button', { name: 'Sí, aprobar' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo aprobar: La solicitud 1 está APROBADA')
    await waitFor(() => expect(backend.pedidosDe('GET').length).toBe(pedidosAntes + 1))
  })

  it('las decididas solo se pueden borrar', async () => {
    renderizar()
    await ficha('Ana')
    await userEvent.click(screen.getByRole('tab', { name: 'Aprobadas' }))
    const carla = await ficha('Carla')
    expect(within(carla).queryByRole('button', { name: /Aprobar|Rechazar|Editar/ })).not.toBeInTheDocument()
    expect(within(carla).getByRole('button', { name: 'Borrar la solicitud de Carla' })).toBeInTheDocument()
  })

  it('editar el monto guarda y vuelve a las fichas con la nueva cuota', async () => {
    renderizar()
    const ana = await ficha('Ana')
    await userEvent.click(within(ana).getByRole('button', { name: 'Editar la solicitud de Ana' }))
    const monto = screen.getByLabelText(/Monto/)
    await userEvent.clear(monto)
    await userEvent.type(monto, '200000')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    const actualizada = await ficha('Ana')
    expect(backend.pedidosDe('PUT')[0].cuerpo).toMatchObject({ monto: '200000', estado: 'PENDIENTE' })
    expect(actualizada).toHaveTextContent('$ 200.000')
    expect(actualizada).toHaveTextContent('$ 20.000')
  })

  it('un DNI vacío al editar marca el campo y no vuelve a las fichas', async () => {
    renderizar()
    const ana = await ficha('Ana')
    await userEvent.click(within(ana).getByRole('button', { name: 'Editar la solicitud de Ana' }))
    await userEvent.clear(screen.getByLabelText('DNI'))
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByLabelText('DNI')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByRole('heading', { name: 'Editar la solicitud de Ana' })).toBeInTheDocument()
    expect(backend.pedidosDe('PUT')).toHaveLength(0)
  })

  it('borrar con confirmación saca la ficha', async () => {
    renderizar()
    const ana = await ficha('Ana')
    await userEvent.click(within(ana).getByRole('button', { name: 'Borrar la solicitud de Ana' }))
    expect(screen.getByText('Se va a borrar la solicitud de Ana. No se puede deshacer.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Sí, borrar' }))

    await waitFor(() => expect(screen.queryByRole('article', { name: 'Ana' })).not.toBeInTheDocument())
    expect(backend.pedidosDe('DELETE')[0].url).toMatch(/\/api\/solicitudes\/1$/)
  })

  it('"Cerrar" avisa para cerrar', async () => {
    const { onCerrar } = renderizar()
    await ficha('Ana')
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(onCerrar).toHaveBeenCalled()
  })
})
