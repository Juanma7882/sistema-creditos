import { Link } from 'react-router'
import type { EstadoSolicitud } from '../tipos'

const NOMBRES: Record<EstadoSolicitud, string> = {
  PENDIENTE: 'pendientes',
  APROBADA: 'aprobadas',
  RECHAZADA: 'rechazadas',
}

export function EstadoVacio({ filtro }: { filtro: EstadoSolicitud | undefined }) {
  return (
    <div className="rounded-2xl border border-dashed border-borde bg-superficie/50 px-6 py-14 text-center">
      <p className="mb-2 text-lg font-medium">
        {filtro ? `No hay solicitudes ${NOMBRES[filtro]}` : 'Todavía no hay solicitudes'}
      </p>
      <p className="mb-6 text-sm text-texto-suave">
        {filtro ? 'Probá con otro filtro.' : 'Cargá la primera y mirá la cuota calculada al instante.'}
      </p>
      {!filtro && (
        <Link
          to="/app/nueva"
          className="inline-block rounded-lg bg-acento px-4 py-2 font-medium text-white hover:bg-acento-fuerte"
        >
          Crear la primera solicitud
        </Link>
      )}
    </div>
  )
}
