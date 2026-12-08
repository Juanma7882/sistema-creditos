import type { ValoresFormulario } from './esquema'
import type { DatosActualizacion, EstadoSolicitud, Solicitud } from './tipos'

/** El formulario trabaja con texto; los números de la API se pasan a string. */
export function aValores(s: Solicitud): ValoresFormulario {
  return {
    nombreSolicitante: s.nombreSolicitante,
    dni: s.dni,
    monto: String(s.monto),
    plazoMeses: String(s.plazoMeses),
    tasaAnual: String(s.tasaAnual),
    estado: s.estado,
  }
}

/**
 * Lo que hay que mandar al PUT para cambiar solo el estado: el backend pide la solicitud completa,
 * así que van los mismos datos que ya tiene. Monto y tasa viajan con dos decimales, como los guarda.
 */
export function aDatosActualizacion(s: Solicitud, estado: EstadoSolicitud): DatosActualizacion {
  return {
    nombreSolicitante: s.nombreSolicitante,
    dni: s.dni,
    monto: s.monto.toFixed(2),
    plazoMeses: s.plazoMeses,
    tasaAnual: s.tasaAnual.toFixed(2),
    estado,
  }
}
