import type { EstadoSolicitud } from '../tipos'

const ESTILOS: Record<EstadoSolicitud, { texto: string; clases: string }> = {
  PENDIENTE: { texto: 'Pendiente', clases: 'bg-aviso/15 text-aviso border-aviso/30' },
  APROBADA: { texto: 'Aprobada', clases: 'bg-exito/15 text-exito border-exito/30' },
  RECHAZADA: { texto: 'Rechazada', clases: 'bg-peligro/15 text-peligro border-peligro/30' },
}

// El estado se lee en el texto, no solo en el color (accesible para daltonismo).
export function InsigniaEstado({ estado }: { estado: EstadoSolicitud }) {
  const { texto, clases } = ESTILOS[estado]
  return <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${clases}`}>{texto}</span>
}
