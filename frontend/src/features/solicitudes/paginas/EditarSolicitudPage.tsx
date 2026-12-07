import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../../app/hooks'
import { BannerError } from '../../../shared/BannerError'
import { api, esErrorApi, type ErrorApi } from '../api'
import { FormularioSolicitud } from '../componentes/FormularioSolicitud'
import type { ValoresFormulario } from '../esquema'
import { actualizarSolicitud, reiniciarGuardado } from '../solicitudesSlice'
import type { DatosActualizacion, Solicitud } from '../tipos'

type Carga =
  | { estado: 'cargando' }
  | { estado: 'error'; error: ErrorApi }
  | { estado: 'listo'; solicitud: Solicitud }

// El formulario trabaja con texto; los números de la API se pasan a string.
function aValores(s: Solicitud): ValoresFormulario {
  return {
    nombreSolicitante: s.nombreSolicitante,
    dni: s.dni,
    monto: String(s.monto),
    plazoMeses: String(s.plazoMeses),
    tasaAnual: String(s.tasaAnual),
    estado: s.estado,
  }
}

function Encabezado() {
  return (
    <h1 id="titulo-editar" className="mb-6 text-2xl font-semibold tracking-tight">
      Editar solicitud
    </h1>
  )
}

function VolverALista() {
  return (
    <Link to="/app" className="text-acento-fuerte underline-offset-4 hover:underline">
      Volver a las solicitudes
    </Link>
  )
}

export default function EditarSolicitudPage() {
  const id = Number(useParams().id)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const guardado = useAppSelector((state) => state.solicitudes.guardado)
  const [carga, setCarga] = useState<Carga>({ estado: 'cargando' })
  const [intento, setIntento] = useState(0)

  // Se limpia al entrar y al salir: el formulario (hijo) corre sus efectos antes que esta página,
  // así que limpiar solo al entrar dejaría ver un instante el error de una visita anterior.
  useEffect(() => {
    dispatch(reiniciarGuardado())
    return () => {
      dispatch(reiniciarGuardado())
    }
  }, [dispatch])

  // La solicitud se pide siempre al backend: así también funciona si se entra directo por URL o con F5.
  useEffect(() => {
    let vigente = true // evita actualizar el estado si la persona ya se fue de la página
    api
      .obtener(id)
      .then((solicitud) => vigente && setCarga({ estado: 'listo', solicitud }))
      .catch((e) => {
        const error = esErrorApi(e) ? e : { tipo: 'servidor' as const, mensaje: 'Ocurrió un error inesperado.', errores: [] }
        if (vigente) setCarga({ estado: 'error', error })
      })
    return () => {
      vigente = false
    }
  }, [id, intento])

  function reintentarCarga() {
    setCarga({ estado: 'cargando' })
    setIntento((n) => n + 1)
  }

  async function guardar(datos: DatosActualizacion): Promise<ErrorApi | null> {
    const resultado = await dispatch(actualizarSolicitud({ id, datos }))
    if (actualizarSolicitud.fulfilled.match(resultado)) {
      navigate('/app', { state: { aviso: 'Cambios guardados.' } })
      return null
    }
    return resultado.payload ?? null
  }

  let contenido
  if (carga.estado === 'cargando') {
    contenido = (
      <div role="status" aria-label="Cargando solicitud" className="animate-pulse space-y-5">
        <div className="h-10 rounded-lg bg-superficie-alta" />
        <div className="h-10 rounded-lg bg-superficie-alta" />
        <div className="h-10 rounded-lg bg-superficie-alta" />
      </div>
    )
  } else if (carga.estado === 'error') {
    contenido =
      carga.error.tipo === 'no-encontrada' || carga.error.tipo === 'validacion' ? (
        <div className="space-y-4">
          <p>La solicitud que buscás no existe.</p>
          <VolverALista />
        </div>
      ) : (
        <BannerError mensaje={carga.error.mensaje} onReintentar={reintentarCarga} />
      )
  } else if (carga.solicitud.estado !== 'PENDIENTE') {
    contenido = (
      <div className="space-y-4">
        <p>
          Esta solicitud ya está <strong>{carga.solicitud.estado.toLowerCase()}</strong>. Solo se pueden editar
          las pendientes.
        </p>
        <VolverALista />
      </div>
    )
  } else {
    contenido = (
      <FormularioSolicitud
        modo="editar"
        valoresIniciales={aValores(carga.solicitud)}
        enviando={guardado.estado === 'cargando'}
        error={guardado.error}
        onEnviar={guardar}
        onCancelar={() => navigate('/app')}
      />
    )
  }

  return (
    <section aria-labelledby="titulo-editar" className="mx-auto max-w-2xl">
      <Encabezado />
      <div className="rounded-2xl border border-borde bg-superficie p-6">{contenido}</div>
    </section>
  )
}
