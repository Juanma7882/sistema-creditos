import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import type { ErrorApi } from './api'
import type { ValoresFormulario } from './esquema'
import { crearSolicitud, reiniciarGuardado } from './solicitudesSlice'
import type { DatosActualizacion, Solicitud } from './tipos'

export const FORMULARIO_VACIO: ValoresFormulario = {
  nombreSolicitante: '',
  dni: '',
  monto: '',
  plazoMeses: '',
  tasaAnual: '',
  estado: 'PENDIENTE',
}

interface Opciones {
  // Qué hacer al crear. Si no se pasa, se vuelve a la lista con el aviso (formulario clásico);
  // la sala pasa la suya para quedarse en el juego.
  alCrear?: (solicitud: Solicitud) => void
}

/**
 * El alta de una solicitud, compartida por el formulario clásico y la hoja de la sala.
 * Si falla, devuelve el error para que el formulario pinte los 400 debajo de cada campo.
 */
export function useCrearSolicitud({ alCrear }: Opciones = {}) {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const guardado = useAppSelector((state) => state.solicitudes.guardado)

  // Se limpia al entrar y al salir: el formulario (hijo) corre sus efectos antes que quien usa
  // este hook, así que limpiar solo al entrar dejaría ver un instante el error de una visita anterior.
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
      if (alCrear) alCrear(resultado.payload)
      else navigate('/app', { state: { aviso: 'Solicitud creada.' } })
      return null
    }
    // El error también quedó en Redux (guardado.error).
    return resultado.payload ?? null
  }

  return { crear, enviando: guardado.estado === 'cargando', error: guardado.error }
}
