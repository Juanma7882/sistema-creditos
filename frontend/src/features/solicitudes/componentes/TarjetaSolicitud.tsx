import { Link } from 'react-router'
import { formatearFecha } from '../../../shared/formato'
import type { Solicitud } from '../tipos'
import { DatosSolicitud } from './DatosSolicitud'
import { InsigniaEstado } from './InsigniaEstado'

interface Props {
  solicitud: Solicitud
  borrando: boolean
  onBorrar: (solicitud: Solicitud) => void
}

export function TarjetaSolicitud({ solicitud, borrando, onBorrar }: Props) {
  const s = solicitud
  return (
    <article
      aria-labelledby={`solicitud-${s.id}`}
      className="flex w-full flex-col rounded-2xl border border-borde bg-superficie p-5 transition-colors hover:border-acento/50"
    >
      <div className="mb-1 flex items-start justify-between gap-3">
        <h2 id={`solicitud-${s.id}`} className="font-semibold">
          {s.nombreSolicitante}
        </h2>
        <InsigniaEstado estado={s.estado} />
      </div>
      <p className="mb-4 text-sm text-texto-suave">
        DNI {s.dni} · {formatearFecha(s.fechaCreacion)}
      </p>

      <DatosSolicitud solicitud={s} className="mb-5" />

      <div className="mt-auto flex items-center gap-2">
        {s.estado === 'PENDIENTE' ? (
          <Link
            to={`/app/${s.id}/editar`}
            className="rounded-lg border border-borde px-3 py-1.5 text-sm hover:border-acento hover:text-acento-fuerte"
          >
            Editar<span className="sr-only"> la solicitud de {s.nombreSolicitante}</span>
          </Link>
        ) : (
          <span className="text-xs text-texto-suave">Solo se editan las pendientes</span>
        )}
        <button
          type="button"
          onClick={() => onBorrar(s)}
          disabled={borrando}
          className="ml-auto rounded-lg px-3 py-1.5 text-sm text-peligro hover:bg-peligro/10 disabled:opacity-50"
        >
          {borrando ? 'Borrando…' : 'Borrar'}
          <span className="sr-only"> la solicitud de {s.nombreSolicitante}</span>
        </button>
      </div>
    </article>
  )
}
