// Espejo de los JSON del backend.
// "as const" deja la lista fija, y de ahí sale el tipo 'PENDIENTE' | 'APROBADA' | 'RECHAZADA':
// una sola fuente de verdad para el tipo, el select del formulario y el esquema de Zod.
export const ESTADOS = ['PENDIENTE', 'APROBADA', 'RECHAZADA'] as const
export type EstadoSolicitud = (typeof ESTADOS)[number]

export interface Solicitud {
  id: number
  nombreSolicitante: string
  dni: string
  monto: number
  plazoMeses: number
  tasaAnual: number
  estado: EstadoSolicitud
  cuota: number
  totalAPagar: number
  fechaCreacion: string
}

// Monto y tasa viajan como string ("150000.50"): el backend los lee como BigDecimal
// sin pasar nunca por un número de punto flotante.
export interface DatosSolicitud {
  nombreSolicitante: string
  dni: string
  monto: string
  plazoMeses: number
  tasaAnual: string
}

export interface DatosActualizacion extends DatosSolicitud {
  estado: EstadoSolicitud
}

export interface DatosSimulacion {
  monto: string
  plazoMeses: number
  tasaAnual: string
}

export interface Simulacion {
  cuota: number
  totalAPagar: number
}

export interface ErrorCampo {
  campo: string
  motivo: string
}

// Estado de cada operación asíncrona que sigue Redux.
export type EstadoOperacion = 'inactivo' | 'cargando' | 'exito' | 'error'
