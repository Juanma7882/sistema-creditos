import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { ErrorApi } from '../api'
import type { ValoresFormulario } from '../esquema'
import { FormularioSolicitud } from './FormularioSolicitud'

const VACIO: ValoresFormulario = {
  nombreSolicitante: '',
  dni: '',
  monto: '',
  plazoMeses: '',
  tasaAnual: '',
  estado: 'PENDIENTE',
}

function renderizar(props: { error?: ErrorApi | null; enviando?: boolean; respuesta?: ErrorApi | null } = {}) {
  const onEnviar = vi.fn(async () => props.respuesta ?? null)
  const utilidades = render(
    <FormularioSolicitud
      modo="crear"
      valoresIniciales={VACIO}
      enviando={props.enviando ?? false}
      error={props.error ?? null}
      onEnviar={onEnviar}
      onCancelar={() => {}}
    />,
  )
  return { onEnviar, ...utilidades }
}

async function completarValido() {
  await userEvent.type(screen.getByLabelText('Nombre y apellido'), 'Ana Prueba')
  await userEvent.type(screen.getByLabelText('DNI'), '12345678')
  await userEvent.type(screen.getByLabelText('Monto'), '150000,50')
  await userEvent.type(screen.getByLabelText('Plazo (meses)'), '12')
  await userEvent.type(screen.getByLabelText('Tasa nominal anual (%)'), '75,5')
}

describe('FormularioSolicitud', () => {
  beforeEach(() => {
    // La vista previa llama a la API de simulación: la reemplazamos por una respuesta fija.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ cuota: 8884.88, totalAPagar: 106618.56 }), { status: 200 })),
    )
  })

  it('valida antes de enviar y enfoca el primer campo con error', async () => {
    const { onEnviar } = renderizar()

    await userEvent.click(screen.getByRole('button', { name: 'Crear solicitud' }))

    expect(onEnviar).not.toHaveBeenCalled()
    expect(screen.getByText('El nombre es obligatorio')).toBeInTheDocument()
    expect(screen.getByLabelText('Nombre y apellido')).toHaveFocus()
    expect(screen.getByLabelText('DNI')).toHaveAttribute('aria-invalid', 'true')
  })

  it('envía los datos normalizados cuando son válidos', async () => {
    const { onEnviar } = renderizar()

    await completarValido()
    await userEvent.click(screen.getByRole('button', { name: 'Crear solicitud' }))

    // La coma pasa a punto y el monto sigue siendo texto: nunca se convierte a número de punto flotante.
    expect(onEnviar).toHaveBeenCalledWith({
      nombreSolicitante: 'Ana Prueba',
      dni: '12345678',
      monto: '150000.50',
      plazoMeses: 12,
      tasaAnual: '75.5',
      estado: 'PENDIENTE',
    })
  })

  it('muestra la cuota que devuelve la simulación del backend', async () => {
    renderizar()

    await userEvent.type(screen.getByLabelText('Monto'), '100000')
    await userEvent.type(screen.getByLabelText('Plazo (meses)'), '12')
    await userEvent.type(screen.getByLabelText('Tasa nominal anual (%)'), '12')

    // findBy espera (hasta 1 s) a que pase el debounce y llegue la respuesta.
    expect(await screen.findByText(/8\.884,88/)).toBeInTheDocument()
  })

  it('pinta los errores 400 del servidor en su campo y lo enfoca', async () => {
    // El front deja pasar los datos, pero el backend los rechaza (ej. otra regla del servidor).
    renderizar({
      respuesta: {
        tipo: 'validacion',
        mensaje: 'Hay datos inválidos',
        errores: [{ campo: 'dni', motivo: 'Motivo informado por el servidor' }],
      },
    })
    await completarValido()
    await userEvent.click(screen.getByRole('button', { name: 'Crear solicitud' }))

    const dni = screen.getByLabelText('DNI')
    const mensaje = await screen.findByText('Motivo informado por el servidor')
    expect(dni).toHaveFocus()
    expect(dni.getAttribute('aria-describedby')).toContain(mensaje.id)
  })

  it('muestra un banner con Reintentar ante un error de red', () => {
    renderizar({ error: { tipo: 'red', mensaje: 'No pudimos conectar con el servidor.', errores: [] } })

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos conectar con el servidor.')
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument()
  })

  it('bloquea el botón mientras envía', () => {
    renderizar({ enviando: true })

    expect(screen.getByRole('button', { name: 'Guardando…' })).toBeDisabled()
  })
})
