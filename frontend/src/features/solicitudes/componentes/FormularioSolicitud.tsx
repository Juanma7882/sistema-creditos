import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { BannerError } from '../../../shared/BannerError'
import { formatearMoneda } from '../../../shared/formato'
import type { ErrorApi } from '../api'
import {
  CAMPOS,
  erroresDelServidor,
  erroresDeZod,
  esquemaSolicitud,
  type CampoFormulario,
  type ErroresFormulario,
  type ValoresFormulario,
} from '../esquema'
import { ESTADOS, type DatosActualizacion } from '../tipos'
import { useSimulacion } from '../useSimulacion'
import { Campo } from './Campo'

interface Props {
  modo: 'crear' | 'editar'
  valoresIniciales: ValoresFormulario
  enviando: boolean
  // Error del último guardado (viene de Redux). Los 400 se pintan en cada campo; el resto, en un banner.
  error: ErrorApi | null
  // Devuelve el error si el guardado falló, para pintar los 400 en el momento del envío.
  onEnviar: (datos: DatosActualizacion) => Promise<ErrorApi | null>
  onCancelar: () => void
  // Prefijo de los ids de los campos. Hace falta cuando hay dos formularios montados a la vez
  // (en la sala, la hoja de la mesa y la edición del expediente).
  prefijoIds?: string
}

const NOMBRE_ESTADO = { PENDIENTE: 'Pendiente', APROBADA: 'Aprobada', RECHAZADA: 'Rechazada' }

function enfocarPrimerError(errores: ErroresFormulario, prefijo: string) {
  const primero = CAMPOS.find((campo) => errores[campo])
  if (primero) document.getElementById(`${prefijo}campo-${primero}`)?.focus()
}

/**
 * El contenido del formulario vive en estado local (useState), no en Redux:
 * solo le importa a esta pantalla y cambia en cada tecla.
 */
export function FormularioSolicitud({
  modo,
  valoresIniciales,
  enviando,
  error,
  onEnviar,
  onCancelar,
  prefijoIds = '',
}: Props) {
  const [valores, setValores] = useState<ValoresFormulario>(valoresIniciales)
  const [errores, setErrores] = useState<ErroresFormulario>({})
  const formulario = useRef<HTMLFormElement>(null)
  const simulacion = useSimulacion(valores.monto, valores.plazoMeses, valores.tasaAnual)

  function cambiar(campo: CampoFormulario) {
    return (evento: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setValores((anteriores) => ({ ...anteriores, [campo]: evento.target.value }))
      // Al corregir un campo, su error desaparece.
      setErrores((anteriores) => ({ ...anteriores, [campo]: undefined }))
    }
  }

  async function enviar(evento: FormEvent) {
    evento.preventDefault()
    if (enviando) return

    const resultado = esquemaSolicitud.safeParse(valores)
    if (!resultado.success) {
      const deZod = erroresDeZod(resultado.error)
      setErrores(deZod)
      enfocarPrimerError(deZod, prefijoIds)
      return
    }
    setErrores({})

    // Si el backend responde 400, sus errores se pintan debajo de cada campo, igual que los de Zod.
    const errorGuardado = await onEnviar(resultado.data)
    if (errorGuardado?.tipo === 'validacion' && errorGuardado.errores.length > 0) {
      const delServidor = erroresDelServidor(errorGuardado.errores)
      setErrores(delServidor)
      enfocarPrimerError(delServidor, prefijoIds)
    }
  }

  const mostrarBanner = error && (error.tipo !== 'validacion' || error.errores.length === 0)
  // Ante un 409 reintentar no sirve: la solicitud ya no es editable.
  const sePuedeReintentar = error?.tipo === 'red' || error?.tipo === 'servidor'

  return (
    <form ref={formulario} onSubmit={enviar} noValidate className="flex flex-col gap-5">
      {mostrarBanner && (
        <BannerError
          mensaje={error.mensaje}
          onReintentar={sePuedeReintentar ? () => formulario.current?.requestSubmit() : undefined}
        />
      )}

      <Campo
        prefijo={prefijoIds}
        nombre="nombreSolicitante"
        etiqueta="Nombre y apellido"
        value={valores.nombreSolicitante}
        onChange={cambiar('nombreSolicitante')}
        error={errores.nombreSolicitante}
        autoComplete="off"
        maxLength={100}
      />

      <Campo
        prefijo={prefijoIds}
        nombre="dni"
        etiqueta="DNI"
        value={valores.dni}
        onChange={cambiar('dni')}
        error={errores.dni}
        ayuda="7 u 8 dígitos, sin puntos."
        inputMode="numeric"
        autoComplete="off"
        maxLength={8}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <Campo
          prefijo={prefijoIds}
          nombre="monto"
          etiqueta="Monto"
          value={valores.monto}
          onChange={cambiar('monto')}
          error={errores.monto}
          ayuda="Sin puntos de miles. Ej: 150000,50"
          inputMode="decimal"
          autoComplete="off"
        />
        <Campo
          prefijo={prefijoIds}
          nombre="plazoMeses"
          etiqueta="Plazo (meses)"
          value={valores.plazoMeses}
          onChange={cambiar('plazoMeses')}
          error={errores.plazoMeses}
          ayuda="Entre 3 y 60."
          inputMode="numeric"
          autoComplete="off"
        />
        <Campo
          prefijo={prefijoIds}
          nombre="tasaAnual"
          etiqueta="Tasa nominal anual (%)"
          value={valores.tasaAnual}
          onChange={cambiar('tasaAnual')}
          error={errores.tasaAnual}
          ayuda="Ej: 75,5"
          inputMode="decimal"
          autoComplete="off"
        />
      </div>

      {modo === 'editar' && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${prefijoIds}campo-estado`} className="text-sm font-medium">
            Estado
          </label>
          <select
            id={`${prefijoIds}campo-estado`}
            name="estado"
            value={valores.estado}
            onChange={cambiar('estado')}
            aria-describedby={`${prefijoIds}ayuda-estado`}
            className="rounded-lg border border-borde bg-fondo px-3 py-2 focus:border-acento focus:outline-none focus:ring-2 focus:ring-acento/30"
          >
            {ESTADOS.map((estado) => (
              <option key={estado} value={estado}>
                {NOMBRE_ESTADO[estado]}
              </option>
            ))}
          </select>
          <p id={`${prefijoIds}ayuda-estado`} className="text-xs text-texto-suave">
            Al aprobarla o rechazarla ya no se va a poder editar.
          </p>
        </div>
      )}

      {/* aria-live: el lector de pantalla anuncia la cuota nueva sin mover el foco. */}
      <section
        aria-live="polite"
        aria-label="Vista previa de la cuota"
        className="rounded-xl border border-acento/30 bg-acento/10 p-4"
      >
        {simulacion.simulacion ? (
          <dl className={`grid grid-cols-2 gap-3 transition-opacity ${simulacion.cargando ? 'opacity-60' : ''}`}>
            <div>
              <dt className="text-xs text-texto-suave">Cuota mensual estimada</dt>
              <dd className="text-xl font-semibold tabular-nums">{formatearMoneda(simulacion.simulacion.cuota)}</dd>
            </div>
            <div>
              <dt className="text-xs text-texto-suave">Total a pagar</dt>
              <dd className="text-xl font-semibold tabular-nums">
                {formatearMoneda(simulacion.simulacion.totalAPagar)}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="text-sm text-texto-suave">
            {simulacion.error
              ? 'No pudimos calcular la cuota ahora. Podés guardar igual.'
              : simulacion.cargando
                ? 'Calculando cuota…'
                : 'Completá monto, plazo y tasa para ver la cuota.'}
          </p>
        )}
      </section>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancelar}
          className="rounded-lg border border-borde px-4 py-2 hover:border-acento"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={enviando}
          aria-busy={enviando}
          className="rounded-lg bg-acento px-5 py-2 font-medium text-white hover:bg-acento-fuerte disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? 'Guardando…' : modo === 'crear' ? 'Crear solicitud' : 'Guardar cambios'}
        </button>
      </div>
    </form>
  )
}
