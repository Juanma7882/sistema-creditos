import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { FormularioSolicitud } from '../componentes/FormularioSolicitud'
import type { ValoresFormulario } from '../esquema'
import { crearSolicitud, reiniciarGuardado } from '../solicitudesSlice'
import type { ErrorApi } from '../api'
import type { DatosActualizacion } from '../tipos'

const VACIO: ValoresFormulario = {
  nombreSolicitante: '',
  dni: '',
  monto: '',
  plazoMeses: '',
  tasaAnual: '',
  estado: 'PENDIENTE',
}

// "export default" porque React.lazy necesita un módulo con export por defecto.
export default function NuevaSolicitudPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const guardado = useAppSelector((state) => state.solicitudes.guardado)

  // Se limpia al entrar y al salir: el formulario (hijo) corre sus efectos antes que esta página,
  // así que limpiar solo al entrar dejaría ver un instante el error de una visita anterior.
  useEffect(() => {
    dispatch(reiniciarGuardado())
    return () => {
      dispatch(reiniciarGuardado())
    }
  }, [dispatch])

  async function crear({ estado: _estado, ...datos }: DatosActualizacion): Promise<ErrorApi | null> {
    // El alta no manda estado: toda solicitud nueva nace PENDIENTE en el backend.
    const resultado = await dispatch(crearSolicitud(datos))
    if (crearSolicitud.fulfilled.match(resultado)) {
      navigate('/app', { state: { aviso: 'Solicitud creada.' } })
      return null
    }
    // El error también quedó en Redux (guardado.error); se devuelve para que el formulario pinte los 400.
    return resultado.payload ?? null
  }

  return (
    <section aria-labelledby="titulo-nueva" className="mx-auto max-w-2xl">
      <h1 id="titulo-nueva" className="mb-6 text-2xl font-semibold tracking-tight">
        Nueva solicitud
      </h1>
      <div className="rounded-2xl border border-borde bg-superficie p-6">
        <FormularioSolicitud
          modo="crear"
          valoresIniciales={VACIO}
          enviando={guardado.estado === 'cargando'}
          error={guardado.error}
          onEnviar={crear}
          onCancelar={() => navigate('/app')}
        />
      </div>
    </section>
  )
}
