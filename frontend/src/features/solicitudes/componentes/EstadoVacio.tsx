import { Link } from 'react-router'
import type { EstadoSolicitud } from '../tipos'

const NOMBRES: Record<EstadoSolicitud, string> = {
  PENDIENTE: 'pendientes',
  APROBADA: 'aprobadas',
  RECHAZADA: 'rechazadas',
}

interface Props {
  filtro: EstadoSolicitud | undefined
  ofrecerAlta?: boolean // en la sala no: la mesa para crear está en el salón
}

export function EstadoVacio({ filtro, ofrecerAlta = true }: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-borde bg-superficie/50 px-6 py-14 text-center">
      <p className="mb-2 text-lg font-medium">
        {filtro ? `No hay solicitudes ${NOMBRES[filtro]}` : 'Todavía no hay solicitudes'}
      </p>
      <p className="mb-6 text-sm text-texto-suave">
        {filtro ? 'Probá con otro filtro.' : ofrecerAlta ? 'Cargá la primera y mirá la cuota calculada al instante.' : 'Se cargan en la mesa de formularios del salón.'}
      </p>
      {!filtro && ofrecerAlta && (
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
