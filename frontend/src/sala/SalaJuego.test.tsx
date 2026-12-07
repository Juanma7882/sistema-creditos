import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { store } from '../app/store'
import SalaJuego from './SalaJuego'

const JUNTO_A_LA_MESA = { x: 4, y: 7.9 }

function renderizar(inicio?: { x: number; y: number }) {
  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/app/nueva']}>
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
    // La vista previa de cuota llama a la API de simulación.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ cuota: 8884.88, totalAPagar: 106618.56 }), { status: 200 })),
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
    expect(screen.getByRole('button', { name: 'Usar formulario clásico' })).toBeInTheDocument()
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
})
