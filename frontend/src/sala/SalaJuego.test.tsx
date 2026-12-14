import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { crearStore } from '../app/store'
import SalaJuego from './SalaJuego'

const JUNTO_A_LA_MESA = { x: 4, y: 7.9 }
const FRENTE_AL_ESCRITORIO = { x: 10.5, y: 6.4, habitacion: 'oficina' as const }

const CREADA = {
  id: 9,
  nombreSolicitante: 'Walter White',
  dni: '30111222',
  monto: 100000,
  plazoMeses: 12,
  tasaAnual: 45,
  estado: 'PENDIENTE',
  cuota: 10000,
  totalAPagar: 120000,
  fechaCreacion: '2026-12-07T10:00:00',
}

function renderizar(inicio?: { x: number; y: number; habitacion?: 'salon' | 'oficina' }) {
  return render(
    <Provider store={crearStore()}>
      <MemoryRouter initialEntries={['/app']}>
        <SalaJuego inicio={inicio} />
      </MemoryRouter>
    </Provider>,
  )
}

function hoja() {
  return document.querySelector('dialog.hoja') as HTMLDialogElement
}

describe('SalaJuego', () => {
  beforeEach(() => {
    // jsdom no dibuja: un contexto 2D falso donde cualquier método no hace nada.
    const contextoFalso = new Proxy({}, { get: () => () => {} })
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      contextoFalso as unknown as CanvasRenderingContext2D,
    )
    // La vista previa de cuota llama a la API de simulación; el alta, al POST; el expediente, a la lista.
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, opciones: RequestInit = {}) => {
        if (url.includes('/simulacion')) {
          return new Response(JSON.stringify({ cuota: 8884.88, totalAPagar: 106618.56 }), { status: 200 })
        }
        if (opciones.method === 'POST') return new Response(JSON.stringify(CREADA), { status: 201 })
        return new Response(JSON.stringify([CREADA]), { status: 200 })
      }),
    )
  })

  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('tiene nombre accesible e instrucciones asociadas, y toma el foco', () => {
    renderizar()
    const sala = screen.getByRole('application', { name: 'Sala del banco' })
    expect(sala).toHaveAccessibleDescription(/flechas o WASD/)
    expect(sala).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Usar formulario clásico' })).not.toBeInTheDocument()
  })

  it('si pierde el foco avisa que hay que hacer clic, y el clic se lo devuelve', () => {
    renderizar()
    const sala = screen.getByRole('application', { name: 'Sala del banco' })
    expect(screen.queryByRole('button', { name: /hacé clic en el juego/i })).not.toBeInTheDocument()
    act(() => sala.blur())
    fireEvent.click(screen.getByRole('button', { name: /hacé clic en el juego/i }))
    expect(sala).toHaveFocus()
    expect(screen.queryByRole('button', { name: /hacé clic en el juego/i })).not.toBeInTheDocument()
  })

  it('lejos de la mesa no ofrece usarla y la E no abre nada', () => {
    renderizar()
    expect(screen.queryByRole('button', { name: 'Usar la mesa' })).not.toBeInTheDocument()
    fireEvent.keyDown(screen.getByRole('application'), { key: 'e' })
    expect(hoja().open).toBe(false)
  })

  it('junto a la mesa muestra el aviso y el botón "Usar la mesa"', () => {
    renderizar(JUNTO_A_LA_MESA)
    expect(screen.getByText(/completar solicitud/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Usar la mesa' })).toBeInTheDocument()
  })

  it('con la E junto a la mesa abre la hoja con el foco en el primer campo', () => {
    renderizar(JUNTO_A_LA_MESA)
    fireEvent.keyDown(screen.getByRole('application'), { key: 'e' })
    expect(hoja().open).toBe(true)
    expect(screen.getByLabelText('Nombre y apellido')).toHaveFocus()
  })

  it('lo escrito sigue ahí al cerrar y volver a abrir, y el foco vuelve a la sala', async () => {
    renderizar(JUNTO_A_LA_MESA)
    await userEvent.click(screen.getByRole('button', { name: 'Usar la mesa' }))
    await userEvent.type(screen.getByLabelText('Nombre y apellido'), 'Walter')

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(hoja().open).toBe(false)
    expect(screen.getByRole('application')).toHaveFocus()

    await userEvent.click(screen.getByRole('button', { name: 'Usar la mesa' }))
    expect(screen.getByLabelText('Nombre y apellido')).toHaveValue('Walter')
  })

  it('junto a un personaje, la E muestra lo que dice y otra E lo cierra', () => {
    renderizar({ x: 8.5, y: 12.6 }) // a la izquierda del guardia
    expect(screen.getByText(/hablar con el guardia/)).toBeInTheDocument()

    fireEvent.keyDown(screen.getByRole('application'), { key: 'e' })
    expect(screen.getByText('Guardia:')).toBeInTheDocument()
    expect(hoja().open).toBe(false)

    fireEvent.keyDown(screen.getByRole('application'), { key: 'e' })
    expect(screen.queryByText('Guardia:')).not.toBeInTheDocument()
  })

  it('un envío inválido marca el DNI y le pasa el foco', async () => {
    renderizar(JUNTO_A_LA_MESA)
    await userEvent.click(screen.getByRole('button', { name: 'Usar la mesa' }))
    await userEvent.type(screen.getByLabelText('Nombre y apellido'), 'Walter')
    await userEvent.click(screen.getByRole('button', { name: 'Crear solicitud' }))

    expect(screen.getByLabelText('DNI')).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByLabelText('DNI')).toHaveFocus()
  })

  it('al crear desde la hoja se queda en la sala con el aviso y la hoja vuelve en blanco', async () => {
    renderizar(JUNTO_A_LA_MESA)
    await userEvent.click(screen.getByRole('button', { name: 'Usar la mesa' }))
    await userEvent.type(screen.getByLabelText('Nombre y apellido'), 'Walter White')
    await userEvent.type(screen.getByLabelText('DNI'), '30111222')
    await userEvent.type(screen.getByLabelText(/Monto/), '100000')
    await userEvent.type(screen.getByLabelText(/Plazo/), '12')
    await userEvent.type(screen.getByLabelText(/Tasa/), '45')
    await userEvent.click(screen.getByRole('button', { name: 'Crear solicitud' }))

    expect(await screen.findByText('Solicitud creada. Seguí la flecha hasta la Gerencia para verla.')).toBeInTheDocument()
    expect(hoja().open).toBe(false)
    expect(screen.getByRole('application')).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Sala del banco' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Usar la mesa' }))
    expect(screen.getByLabelText('Nombre y apellido')).toHaveValue('')
  })

  it('frente al escritorio, "Usar el escritorio" abre el expediente y al cerrarlo vuelve el foco', async () => {
    renderizar(FRENTE_AL_ESCRITORIO)
    expect(screen.getByText(/gestionar solicitudes/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Usar el escritorio' }))
    const expediente = screen.getByRole('dialog', { name: 'Solicitudes' })
    expect(expediente).toHaveAttribute('open')
    expect(await screen.findByRole('article', { name: 'Walter White' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(expediente).not.toHaveAttribute('open')
    expect(screen.getByRole('application')).toHaveFocus()
  })

  it('con la E frente al escritorio también abre el expediente', () => {
    renderizar(FRENTE_AL_ESCRITORIO)
    fireEvent.keyDown(screen.getByRole('application'), { key: 'e' })
    expect(screen.getByRole('dialog', { name: 'Solicitudes' })).toHaveAttribute('open')
  })

  it('al pisar la puerta "Gerencia" pasa a la oficina y lo anuncia', async () => {
    renderizar({ x: 6, y: 1.4 })
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Oficina de gerencia'))
  })

  it('editar desde el expediente no repite ids con la hoja de la mesa', async () => {
    renderizar(FRENTE_AL_ESCRITORIO)
    await userEvent.click(screen.getByRole('button', { name: 'Usar el escritorio' }))
    const expediente = screen.getByRole('dialog', { name: 'Solicitudes' })
    await userEvent.click(await within(expediente).findByRole('button', { name: 'Editar la solicitud de Walter White' }))

    const ids = [...document.querySelectorAll('[id]')].map((elemento) => elemento.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
    // La etiqueta del expediente apunta a su propio campo, no al de la hoja.
    expect(expediente).toContainElement(within(expediente).getByLabelText('DNI'))
    expect(within(expediente).getByLabelText('DNI')).toHaveValue('30111222')
  })
})
